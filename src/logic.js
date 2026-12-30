// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later

// Spielregeln ohne Bildschirm: Würfel, Erwerb, Lesen, Wertung, Zugfolge. Alles hier ist rein und testbar.
// Quelle: Gesta episcoporum Cameracensium I 89 (MGH SS 7, S. 433-437). [W] = Wibold, [C] = Colvener 1615,
// [K] = Cardoso 2023, [G] = eigene Ergänzung.
import { VIRTUES, KARITAS, WREATHS, BY_SUM } from './virtues.js';

// summe: Wibolds kurze Art [W] · augen: 56 Würfe mit gewöhnlichen Würfeln [G] · vokal: Wibolds volle Regel [W] · rad: Colveners Rundbrett [C]
export const MODES = ['summe', 'augen', 'vokal', 'rad'];
export const VOWELS = 'aeiou';
// Konsonanten-Pyramide: vier Seiten zu je vier Buchstaben; gelesen wird die Seite, auf der sie liegt [W].
export const TETRA = [['b', 'c', 'd', 'f'], ['g', 'h', 'k', 'l'], ['m', 'n', 'p', 'r'], ['s', 't', 'x', 'z']];
export const DIE_STARTS = [0, 1, 2]; // Würfel 1 beginnt mit A, Würfel 2 mit E, Würfel 3 mit I [W]
export const CPU_MISS = 0.1;         // Computer übersieht beim Lesen manchmal einen lesbaren Wurf [G]

// Vokale einer Würfelseite: so viele, wie die Seite Augen hat, im Kreis A E I O V (MGH S. 436).
export function dieFace(die, pips) {
  const s = DIE_STARTS[die];
  const v = (k) => VOWELS[(s + k) % 5];
  switch (pips) {
    case 1: return [v(0)];
    case 2: return [v(1), v(2)];
    case 3: return [v(3), v(4), v(0)];
    case 4: return [v(1), v(2), v(3), v(4)];
    case 5: return [v(0), v(1), v(2), v(3), v(4)];
    default: return [v(0), v(1), v(2), v(3), v(4), v(0)];
  }
}

const KEY = new Map(VIRTUES.map((v) => [v.dice.join(''), v.i]));
export const virtueForDice = (dice) => KEY.get(dice.slice().sort((a, b) => a - b).join(''));
export const diceSum = (dice) => dice[0] + dice[1] + dice[2];

// Vokale eines Worts mit ihrer Stelle. I und V gelten als Vokale (V als U), außer am Wortanfang vor einem Vokal:
// Iustitia, Iudicium, Vigilantia, Virginitas [G, kleinste Lesart].
export function vowelSlots(word) {
  const w = word.toLowerCase().replace(/j/g, 'i').replace(/v/g, 'u');
  const out = [];
  for (let k = 0; k < w.length; k++) {
    const c = w[k];
    if (VOWELS.indexOf(c) < 0) continue;
    if (k === 0 && (c === 'i' || c === 'u') && VOWELS.indexOf(w[1]) >= 0) continue;
    out.push({ at: k, v: c });
  }
  return out;
}
export const wordVowels = (word) => vowelSlots(word).map((s) => s.v);

// Welche Vokale fehlen im Wurf für dieses Wort? (Mehrfach vorkommende Vokale müssen mehrfach fallen.)
export function missingVowels(word, rolled) {
  const pool = rolled.slice();
  const miss = [];
  for (const c of wordVowels(word)) {
    const k = pool.indexOf(c);
    if (k < 0) miss.push(c); else pool.splice(k, 1);
  }
  return miss;
}

export const consonantFits = (word, side) => TETRA[side].some((c) => word.toLowerCase().indexOf(c) >= 0);

// Karitas (I·I·I): Den Einsen (A, E, I) fehlt das zweite A. Passt der Konsonant, werden die drei Würfel noch einmal
// geworfen; zeigt eine Seite ein A, ist Karitas gewonnen. Der einzige zweite Wurf im Spiel [W].
export const needsKaritasThrow = (mode, dice, tetra) =>
  mode === 'vokal' && dice.every((d) => d === 1) && consonantFits(VIRTUES[KARITAS].la, tetra);
export const karitasHit = (k2) => k2.some((p, d) => dieFace(d, p).indexOf('a') >= 0);

export const rolledVowels = (roll) => roll.dice.flatMap((p, k) => dieFace(k, p));

const d6 = (rng) => 1 + Math.floor(rng() * 6);
const three = (rng) => [d6(rng), d6(rng), d6(rng)];

export function makeRoll(mode, rng = Math.random) {
  if (mode === 'rad') return { wheel: Math.floor(rng() * 56) };
  const roll = { dice: three(rng) };
  if (mode === 'vokal') {
    roll.tetra = Math.floor(rng() * 4);
    if (needsKaritasThrow(mode, roll.dice, roll.tetra)) roll.karitas2 = three(rng);
  }
  return roll;
}

// Einen einzelnen Würfel neu werfen (Nachwurf [G]). part: 0–2 Würfel, 3 Pyramide; beim Rad wird neu gedreht.
export function rerollPart(mode, roll, part, rng = Math.random) {
  if (mode === 'rad') return makeRoll(mode, rng);
  const r = { dice: roll.dice.slice() };
  if (mode === 'vokal') r.tetra = roll.tetra;
  if (part === 3) r.tetra = Math.floor(rng() * 4);
  else r.dice[part] = d6(rng);
  if (needsKaritasThrow(mode, r.dice, r.tetra)) r.karitas2 = three(rng);
  return r;
}

// Urteil über einen Wurf. owner: Besitzer je Tugend (-1 frei).
// Ergebnis: v (gezeigte Tugend), won (Tugenden, die der Wurf bringt), ok, reason, missing.
export function judge(mode, roll, owner, player) {
  if (mode === 'summe') {
    const s = diceSum(roll.dice), group = BY_SUM[s];
    const free = group.filter((i) => owner[i] < 0);
    const res = { v: free.length ? free[0] : group[0], sum: s, won: free, ok: free.length > 0, reason: null, missing: [] };
    if (!res.ok) res.reason = group.every((i) => owner[i] === player) ? 'own' : 'taken';
    return res;
  }
  const v = mode === 'rad' ? roll.wheel : virtueForDice(roll.dice);
  const res = { v, won: [], ok: false, reason: null, missing: [] };
  if (owner[v] === player) { res.reason = 'own'; return res; }
  if (owner[v] >= 0) { res.reason = 'taken'; return res; }
  if (mode === 'vokal') {
    const word = VIRTUES[v].la;
    if (!consonantFits(word, roll.tetra)) { res.reason = 'consonant'; return res; }
    if (v === KARITAS) {
      if (!karitasHit(roll.karitas2)) { res.reason = 'vowels'; res.missing = ['a']; return res; }
    } else {
      res.missing = missingVowels(word, rolledVowels(roll));
      if (res.missing.length) { res.reason = 'vowels'; return res; }
    }
  }
  res.ok = true;
  res.won = [v];
  return res;
}

// ---------- Wertung ----------
// count [W]: Anzahl; Karitas zählt für zwei, „wenn nötig“, d. h. sie entscheidet den Gleichstand.
// points [K/G]: Augensumme je Tugend; Bund (Summe 21) zählt das Doppelte des höheren Werts, Karitas doppelt.
//   unions 'all21': jede Tugend der Summe s mit jeder der Summe 21-s (Wibolds Wortlaut), bestmöglich gepaart;
//   unions 'cardoso': feste 28 Paare nach Cardosos Tabelle.
export function tally(owned, { scoring = 'count', unions = 'all21', wreaths = false } = {}) {
  const has = new Set(owned);
  const karitas = has.has(KARITAS);
  const pairs = [];
  if (unions === 'cardoso') {
    for (const i of owned) { const p = VIRTUES[i].partner; if (i < p && has.has(p)) pairs.push([i, p]); }
  } else {
    for (let s = 3; s <= 10; s++) {
      const lo = BY_SUM[s].filter((i) => has.has(i)), hi = BY_SUM[21 - s].filter((i) => has.has(i));
      for (let k = 0; k < Math.min(lo.length, hi.length); k++) pairs.push([lo[k], hi[k]]);
    }
  }
  const paired = new Set([].concat.apply([], pairs));
  let points = 0;
  for (const [a, b] of pairs) points += 2 * Math.max(VIRTUES[a].pts, VIRTUES[b].pts);
  for (const i of owned) if (!paired.has(i)) points += i === KARITAS ? 2 * VIRTUES[i].pts : VIRTUES[i].pts;
  const done = wreaths ? WREATHS.filter((w) => w.members.every((m) => has.has(m))) : [];
  const bonus = done.reduce((s, w) => s + w.bonus, 0);
  points += bonus;
  const count = owned.length;
  return { count, karitas, points, unions: pairs, wreaths: done, bonus, value: scoring === 'points' ? points : count };
}

// Reihenfolge der Spieler; tied: gleichauf bis zuletzt (Wibold: dann sind sie Brüder in der Liebe).
export function ranking(g) {
  const s = g.setup;
  const key = (r) => (s.scoring === 'points' ? [r.value, r.count] : [r.value, r.karitas ? 1 : 0]);
  const list = g.players.map((p, k) => ({ k, name: p.name, ...tally(p.owned, s) }));
  list.sort((a, b) => { const x = key(a), y = key(b); return y[0] - x[0] || y[1] - x[1]; });
  const top = key(list[0]);
  for (const r of list) { const x = key(r); r.top = x[0] === top[0] && x[1] === top[1]; }
  return list;
}

// ---------- Partie ----------
export const DEFAULT_SETUP = {
  players: [{ name: 'Du', cpu: false }],
  mode: 'summe',
  read: true,        // Vokalwürfel: selbst lesen [W: si valemus]
  end: 'sext',       // 'sext' feste Zahl Würfe, 'target' wer zuerst N Tugenden hat [C], 'all' alle verteilt [W]
  rounds: 8,
  target: 10,
  scoring: 'count',  // 'count' [W] oder 'points' [K/G]
  unions: 'all21',   // bei Punkten: 'all21' oder 'cardoso'
  reroll: true,      // Nachwurf eines Würfels nach einem Fehlwurf, mit Vorschau [G]
  wreaths: false,    // Kränze [G]
  learn: false,      // Lese-Rätsel: Lösung zeigen, Bedeutung erraten [G]
  talk: false,       // Gesprächsfragen zu gewonnenen Tugenden [G]
};

export function newGame(setup) {
  const s = { ...DEFAULT_SETUP, ...setup };
  if (s.scoring !== 'points') s.wreaths = false; // Kränze wirken nur auf Punkte
  const solo = s.players.length === 1;
  return {
    setup: { ...s, players: s.players.map((p) => ({ ...p })), end: solo ? 'sext' : s.end },
    players: s.players.map((p) => ({ name: p.name, cpu: !!p.cpu, owned: [], throws: 0 })),
    owner: new Array(56).fill(-1),
    turn: 0,
    roll: null,      // Wurf des laufenden Zugs
    result: null,    // Urteil dazu
    rerolled: false, // Nachwurf in diesem Zug schon benutzt
    over: false,
  };
}

export const valueOf = (g, k) => tally(g.players[k].owned, g.setup).value;
const reads = (g) => g.setup.mode === 'vokal' && g.setup.read;

export function throwDice(g, rng = Math.random) {
  g.roll = makeRoll(g.setup.mode, rng);
  g.rerolled = false;
  g.players[g.turn].throws++;
  return settle(g, rng);
}

export function canReroll(g) {
  const r = g.result;
  return !g.over && g.setup.reroll && !g.rerolled && !!r && !r.ok && !r.pending && r.reason !== 'passed' && r.reason !== 'overlooked';
}

export function reroll(g, part, rng = Math.random) {
  g.roll = rerollPart(g.setup.mode, g.roll, part, rng);
  g.rerolled = true;
  return settle(g, rng);
}

function settle(g, rng) {
  const r = judge(g.setup.mode, g.roll, g.owner, g.turn);
  g.result = r;
  // Selbst lesen: Ein Wurf auf eine freie Tugend muss gelesen werden. Karitas liest das Spiel (zweiter Wurf).
  const free = r.ok || r.reason === 'vowels' || r.reason === 'consonant';
  if (reads(g) && free && r.v !== KARITAS) {
    r.readable = r.ok;
    if (g.players[g.turn].cpu) {
      if (r.ok && rng() < CPU_MISS) { r.ok = false; r.won = []; r.reason = 'overlooked'; }
    } else {
      r.ok = false; r.won = []; r.pending = true;
      return r;
    }
  }
  if (r.ok) assign(g, r);
  return r;
}

function assign(g, r) {
  const k = g.turn;
  for (const i of r.won) { g.owner[i] = k; g.players[k].owned.push(i); }
  r.union = -1;
  if (g.setup.scoring === 'points') {
    const before = tally(g.players[k].owned.filter((i) => r.won.indexOf(i) < 0), g.setup).unions.length;
    const after = tally(g.players[k].owned, g.setup);
    if (after.unions.length > before) {
      const pair = after.unions.find((p) => r.won.indexOf(p[0]) >= 0 || r.won.indexOf(p[1]) >= 0);
      if (pair) r.union = r.won.indexOf(pair[0]) >= 0 ? pair[1] : pair[0];
    }
  }
  r.wreaths = g.setup.wreaths ? WREATHS.filter((w) => r.won.some((i) => w.members.indexOf(i) >= 0) && w.members.every((m) => g.owner[m] === k)) : [];
  if (endReached(g, false)) g.over = true;
}

// Selbst gelesen: Der Spieler hat alle Vokale und den Konsonanten gefunden.
export function claimRead(g) {
  const r = g.result;
  if (!r || !r.pending || !r.readable) return false;
  r.pending = false;
  r.ok = true;
  r.won = [r.v];
  assign(g, r);
  return true;
}

// Passen: Der Wurf verfällt. War er lesbar, wird das hinterher gezeigt.
export function passRead(g) {
  const r = g.result;
  if (!r || !r.pending) return;
  r.pending = false;
  r.ok = false;
  r.reason = r.readable ? 'passed' : r.reason;
}

// Ziel erreicht? afterTurn: am Ende eines Zugs (für die feste Zahl an Würfen)
export function endReached(g, afterTurn) {
  if (g.owner.every((o) => o >= 0)) return true;
  const s = g.setup;
  if (s.end === 'target') return g.players.some((p) => p.owned.length >= s.target);
  if (s.end === 'sext' && afterTurn) return g.players.every((p) => p.throws >= s.rounds);
  return false;
}

export function endTurn(g) {
  if (!g.over && endReached(g, true)) g.over = true;
  if (g.over) return;
  g.turn = (g.turn + 1) % g.players.length;
  g.roll = null;
  g.result = null;
  g.rerolled = false;
}

// Leerwurf: Die Tugend (bzw. die ganze Summe) ist schon vergeben; es gibt nichts zu lesen oder zu entscheiden.
export const isBlank = (g) => !!g.result && (g.result.reason === 'taken' || g.result.reason === 'own') && !canReroll(g);

// ---------- Computer ----------
function gain(g, k, won) {
  if (!won.length) return 0;
  const before = valueOf(g, k);
  const after = tally(g.players[k].owned.concat(won), g.setup).value;
  return Math.max(after - before, 0.5); // auch bei Gleichstandsregeln lohnt jede Tugend
}

// Alle Ergebnisse eines Nachwurfs von part, mit Gewicht.
function rerollOutcomes(g, part) {
  const mode = g.setup.mode, roll = g.roll, out = [];
  if (mode === 'rad') { for (let w = 0; w < 56; w++) out.push({ wheel: w }); return out; }
  const n = part === 3 ? 4 : 6;
  for (let x = 0; x < n; x++) {
    const r = { dice: roll.dice.slice(), tetra: roll.tetra };
    if (part === 3) r.tetra = x; else r.dice[part] = x + 1;
    if (needsKaritasThrow(mode, r.dice, r.tetra)) {
      // zweiter Wurf: kein A auf drei Würfeln mit je vier A-Seiten von sechs: (1/3)^3
      out.push({ ...r, karitas2: [1, 1, 1], w: 26 / 27 }, { ...r, karitas2: [2, 1, 2], w: 1 / 27 });
    } else out.push(r);
  }
  return out;
}

// Vorschau für den Menschen: Wie viele Ergebnisse bringen etwas, und welche Tugenden sind erreichbar?
export function rerollPreview(g, part) {
  const virtues = [];
  let hit = 0, total = 0;
  for (const o of rerollOutcomes(g, part)) {
    const w = o.w || 1;
    total += w;
    const res = judge(g.setup.mode, o, g.owner, g.turn);
    if (!res.ok) continue;
    hit += w;
    for (const i of res.won) if (virtues.indexOf(i) < 0) virtues.push(i);
  }
  const n = g.setup.mode === 'rad' ? 56 : part === 3 ? 4 : 6;
  return { part, hits: Math.round((hit / total) * n * 10) / 10, of: n, virtues: virtues.sort((a, b) => a - b) };
}

// Bester Nachwurf nach Erwartungswert. Gibt { part, ev } zurück; part null = nicht nachwerfen.
export function bestReroll(g) {
  const mode = g.setup.mode, k = g.turn;
  const parts = mode === 'rad' ? [0] : mode === 'vokal' ? [0, 1, 2, 3] : [0, 1, 2];
  const miss = reads(g) ? 1 - CPU_MISS : 1;
  let best = { part: null, ev: 0 };
  for (const part of parts) {
    let ev = 0, total = 0;
    for (const o of rerollOutcomes(g, part)) {
      const w = o.w || 1;
      total += w;
      const res = judge(mode, o, g.owner, k);
      if (res.ok) ev += w * gain(g, k, res.won) * (res.v === KARITAS ? 1 : miss);
    }
    ev /= total;
    if (ev > best.ev) best = { part, ev };
  }
  return best;
}
