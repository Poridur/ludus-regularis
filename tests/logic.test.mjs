import test from 'node:test';
import assert from 'node:assert/strict';
import { VIRTUES, WREATHS, KARITAS, BY_SUM } from '../src/virtues.js';
import {
  vowelSlots, TETRA, dieFace, virtueForDice, missingVowels, consonantFits, judge, tally, newGame, throwDice, reroll, canReroll,
  endTurn, ranking, bestReroll, makeRoll, rerollPart, wordVowels, claimRead, passRead, isBlank, rerollPreview,
} from '../src/logic.js';

const name = (n) => VIRTUES.find((v) => v.la === n).i;
const seq = (...xs) => { let k = 0; return () => xs[k++ % xs.length]; };
const free = () => new Array(56).fill(-1);
const pip = (p) => (p - 1) / 6 + 0.01; // rng-Wert für Augenzahl p
const side = (t) => t / 4 + 0.01;      // rng-Wert für Pyramidenseite t
const two = (mode = 'augen', extra = {}) => newGame({ players: [{ name: 'A' }, { name: 'B' }], mode, ...extra });

test('56 Tugenden, jede Würfelkombination genau einmal, Summengruppen 1,1,2,3,…', () => {
  assert.equal(VIRTUES.length, 56);
  const keys = new Set();
  for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) for (let c = b; c <= 6; c++) keys.add(virtueForDice([c, a, b]));
  assert.equal(keys.size, 56);
  const sizes = [];
  for (let s = 3; s <= 18; s++) sizes.push(BY_SUM[s].length);
  assert.deepEqual(sizes, [1, 1, 2, 3, 4, 5, 6, 6, 6, 6, 5, 4, 3, 2, 1, 1]);
});

test('Cardosos feste Bünde: 28 Paare, jeweils Summe 21', () => {
  for (const v of VIRTUES) {
    assert.equal(VIRTUES[v.partner].partner, v.i, v.la);
    assert.equal(v.pts + VIRTUES[v.partner].pts, 21, v.la);
  }
});

test('Vokalwürfel wie in der MGH-Tafel', () => {
  for (let d = 0; d < 3; d++) for (let p = 1; p <= 6; p++) assert.equal(dieFace(d, p).length, p);
  assert.deepEqual([0, 1, 2].map((d) => dieFace(d, 1)[0]), ['a', 'e', 'i']);
  assert.deepEqual(dieFace(0, 3), ['o', 'u', 'a']);
  assert.deepEqual(dieFace(1, 4), ['i', 'o', 'u', 'a']);
  assert.deepEqual(dieFace(2, 6), ['i', 'o', 'u', 'a', 'e', 'i']);
});

test('Lesart: I/V am Wortanfang vor Vokal sind Konsonanten, sonst Vokale', () => {
  assert.deepEqual(wordVowels('Iustitia'), ['u', 'i', 'i', 'a']);
  assert.deepEqual(wordVowels('Vigilantia'), ['i', 'i', 'a', 'i', 'a']);
  assert.deepEqual(wordVowels('Suavitas'), ['u', 'a', 'u', 'i', 'a']);
  assert.deepEqual(missingVowels('Oratio', ['o', 'a', 'i']), ['o']);
  assert.equal(consonantFits('Oratio', 2), true);
  assert.equal(consonantFits('Oratio', 0), false);
});

test('jede Tugend ist mit den Vokalwürfeln erreichbar', () => {
  const ok = new Set();
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) for (let t = 0; t < 4; t++) {
    const r = judge('vokal', { dice: [a, b, c], tetra: t, karitas2: [1, 1, 1] }, free(), 0);
    if (r.ok) ok.add(r.v);
  }
  assert.equal(ok.size, 56);
});

test('Karitas: zweiter Wurf nur bei passendem Konsonanten; ein A genügt', () => {
  assert.equal(makeRoll('vokal', seq(pip(1), pip(1), pip(1), side(0))).karitas2, undefined); // b c d f
  const r = makeRoll('vokal', seq(pip(1), pip(1), pip(1), side(1), pip(2), pip(1), pip(2)));
  assert.deepEqual(r.karitas2, [2, 1, 2]);
  assert.equal(judge('vokal', r, free(), 0).ok, false); // e i · e · o u: kein A
  assert.equal(judge('vokal', { ...r, karitas2: [2, 3, 2] }, free(), 0).ok, true); // u a e
  assert.equal(judge('vokal', { dice: [1, 1, 1], tetra: 0 }, free(), 0).reason, 'consonant');
});

test('kurze Art: Die Summe gewinnt alle freien Tugenden dieser Summe', () => {
  const g = two('summe', { reroll: false });
  g.owner[name('Pax')] = 1;
  throwDice(g, seq(pip(1), pip(1), pip(4))); // Summe 6: Iustitia, Pax, Compunctio
  assert.equal(g.result.ok, true);
  assert.deepEqual(g.players[0].owned.sort(), [name('Iustitia'), name('Compunctio')].sort());
  endTurn(g);
  throwDice(g, seq(pip(2), pip(2), pip(2)));
  assert.equal(g.result.reason, 'taken');
  assert.equal(isBlank(g), true);
});

test('vergebene Tugend kann nicht erworben werden', () => {
  const owner = free();
  owner[name('Pax')] = 1;
  assert.equal(judge('augen', { dice: [3, 1, 2] }, owner, 0).reason, 'taken');
  assert.equal(judge('augen', { dice: [3, 1, 2] }, owner, 1).reason, 'own');
  assert.equal(judge('augen', { dice: [3, 1, 3] }, owner, 0).ok, true);
});

test('Wertung nach Anzahl: Karitas entscheidet den Gleichstand, sonst Brüder', () => {
  const g = two();
  g.players[0].owned = [name('Pax'), name('Spes')];
  g.players[1].owned = [KARITAS, name('Fides')];
  let r = ranking(g);
  assert.equal(r[0].k, 1);
  assert.equal(r[1].top, false);
  g.players[1].owned = [name('Timor'), name('Fides')];
  r = ranking(g);
  assert.equal(r[0].top && r[1].top, true);
});

test('Punkte: jeder Bund mit Summe 21 zählt, bestmöglich gepaart', () => {
  const s = { scoring: 'points', unions: 'all21' };
  // Fletus (16) passt zu Spes und zu Fortitudo (je 5)
  assert.equal(tally([name('Fletus'), name('Fortitudo')], s).points, 32);
  assert.equal(tally([name('Fletus'), name('Fortitudo')], { ...s, unions: 'cardoso' }).points, 21);
  assert.equal(tally([name('Fletus'), name('Spes'), name('Fortitudo')], s).points, 32 + 5);
  assert.equal(tally([KARITAS], s).points, 6);
  assert.equal(tally([KARITAS, name('Humilitas')], s).points, 36);
});

test('Kränze geben Bonus, nur wenn eingeschaltet', () => {
  const theol = WREATHS.find((w) => w.id === 'theol').members;
  assert.equal(tally(theol, { scoring: 'points', wreaths: true }).points - tally(theol, { scoring: 'points' }).points, 10);
});

test('Zugfolge und Ende nach fester Zahl von Würfen', () => {
  const g = two('augen', { end: 'sext', rounds: 2, reroll: false });
  const rng = seq(pip(1), pip(2), pip(3), pip(6), pip(6), pip(6), pip(1), pip(2), pip(3), pip(5), pip(5), pip(5));
  for (let i = 0; i < 4; i++) { throwDice(g, rng); endTurn(g); }
  assert.equal(g.over, true);
  assert.deepEqual(g.players[0].owned, [name('Pax')]);
  assert.equal(ranking(g)[0].k, 1);
});

test('Ziel: wer zuerst N Tugenden hat, beendet sofort', () => {
  const g = two('summe', { end: 'target', target: 2 });
  throwDice(g, seq(pip(1), pip(1), pip(4))); // Summe 6: drei Tugenden
  assert.equal(g.over, true);
});

test('Allein wird immer nach fester Zahl von Würfen gespielt', () => {
  assert.equal(newGame({ players: [{ name: 'A' }], end: 'target' }).setup.end, 'sext');
});

test('Selbst lesen: Wurf bleibt offen, bis gelesen oder gepasst wird', () => {
  // 1·2·3 Pax: Würfel 1 = a, Würfel 2 = i o, Würfel 3 = a e i; Pyramide b c d f passt nicht, s t x z schon
  let g = two('vokal', { read: true });
  throwDice(g, seq(pip(1), pip(2), pip(3), side(3)));
  assert.equal(g.result.pending, true);
  assert.equal(g.result.readable, true);
  assert.equal(claimRead(g), true);
  assert.deepEqual(g.players[0].owned, [name('Pax')]);
  g = two('vokal', { read: true });
  throwDice(g, seq(pip(1), pip(2), pip(3), side(3)));
  passRead(g);
  assert.equal(g.result.reason, 'passed');
  assert.equal(g.players[0].owned.length, 0);
  g = two('vokal', { read: true });
  throwDice(g, seq(pip(1), pip(2), pip(3), side(0)));
  assert.equal(g.result.pending, true);
  assert.equal(g.result.readable, false);
  assert.equal(claimRead(g), false);
});

test('Nachwurf nur nach Fehlwurf und nur einmal', () => {
  const g = two('augen', { reroll: true });
  g.owner[name('Pax')] = 1;
  throwDice(g, seq(pip(1), pip(2), pip(3)));
  assert.equal(canReroll(g), true);
  assert.equal(isBlank(g), false);
  reroll(g, 2, seq(pip(4)));
  assert.equal(g.result.v, name('Castitas'));
  assert.equal(canReroll(g), false);
});

test('Nachwurf hält die Pyramide, wenn ein Würfel neu fällt', () => {
  assert.deepEqual(rerollPart('vokal', { dice: [2, 3, 4], tetra: 2 }, 0, seq(pip(5))), { dice: [5, 3, 4], tetra: 2 });
});

test('Computer wählt einen sinnvollen Nachwurf', () => {
  const g = newGame({ players: [{ name: 'A', cpu: true }, { name: 'B' }], mode: 'augen', reroll: true });
  for (const v of VIRTUES) if (v.dice.indexOf(6) >= 0) g.owner[v.i] = 1;
  g.roll = { dice: [6, 2, 3] };
  g.result = judge('augen', g.roll, g.owner, 0);
  const b = bestReroll(g);
  assert.equal(b.part, 0);
  assert.ok(b.ev > 0);
});

test('Partien laufen in allen Spielarten bis zum Ende durch', () => {
  let s = 1;
  const rng = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const mode of ['summe', 'augen', 'vokal', 'rad']) for (const end of ['sext', 'target', 'all']) for (const scoring of ['count', 'points']) {
    const g = newGame({ players: [{ name: 'A', cpu: true }, { name: 'B', cpu: true }, { name: 'C', cpu: true }], mode, end, scoring, rounds: 20, reroll: true, wreaths: true, read: true });
    let guard = 0;
    while (!g.over && guard++ < 200000) {
      throwDice(g, rng);
      if (canReroll(g)) { const b = bestReroll(g); if (b.part !== null) reroll(g, b.part, rng); }
      endTurn(g);
    }
    assert.equal(g.over, true, `${mode}/${end}`);
    const owned = g.players.reduce((n, p) => n + p.owned.length, 0);
    assert.equal(owned, g.owner.filter((o) => o >= 0).length);
    if (end === 'all') assert.equal(owned, 56);
  }
});

test('Nachwurf-Vorschau zählt treffende Ergebnisse und erreichbare Tugenden', () => {
  const g = newGame({ players: [{ name: 'A' }], mode: 'augen', reroll: true });
  for (const v of VIRTUES) if (v.dice.indexOf(6) >= 0) g.owner[v.i] = 1;
  g.roll = { dice: [6, 2, 3] };
  g.result = judge('augen', g.roll, g.owner, 0);
  const p = rerollPreview(g, 0); // 6 neu: 1–5 treffen (1·2·3 … 5·2·3), 6 nicht
  assert.equal(p.hits, 5);
  assert.equal(p.of, 6);
  assert.equal(p.virtues.length, 5);
  assert.equal(rerollPreview(g, 1).hits, 0); // die 6 bleibt liegen
});

test('Leerwurf und Nachwurf wechseln weder Spieler noch Wurfzahl', () => {
  for (const mode of ['summe', 'augen', 'vokal', 'rad']) {
    for (const rerollOn of [false, true]) {
      const g = two(mode, { rounds: 2, read: false, reroll: rerollOn });
      // Eine Eins auf allen Würfeln, bei Karitas mit passender Pyramide.
      const werfen = () => throwDice(g, seq(0, 0, 0, side(1), 0, 0, 0));
      assert.ok(werfen().ok, mode);
      endTurn(g);
      for (let zug = 1; zug < 4; zug++) {
        assert.equal(g.turn, zug % 2);
        assert.equal(werfen().ok, false);
        assert.equal(canReroll(g), rerollOn);
        assert.equal(isBlank(g), !rerollOn);
        if (rerollOn) reroll(g, 0, () => 0);
        assert.equal(isBlank(g), true);
        assert.equal(canReroll(g), false);
        assert.equal(g.turn, zug % 2);
        assert.deepEqual(g.players.map((p) => p.throws), [1 + Math.floor(zug / 2), Math.ceil(zug / 2)]);
        assert.equal(g.over, false);
        endTurn(g);
        assert.equal(g.over, zug === 3);
      }
    }
  }
});

test('Ziel und letzte freie Tugend beenden die Partie auch beim Nachwurf', () => {
  for (const end of ['target', 'all']) {
    const g = two('rad', { end, target: 1 });
    const n = end === 'all' ? 55 : 1;
    for (let i = 0; i < n; i++) {
      g.owner[i] = 1;
      g.players[1].owned.push(i);
    }
    if (end === 'target') g.setup.target = 2;
    throwDice(g, () => 0);
    assert.ok(canReroll(g));
    reroll(g, 0, () => 0.999);
    if (end === 'target') {
      assert.equal(g.over, false);
      endTurn(g);
      throwDice(g, () => 0);
      reroll(g, 0, () => 0.5);
    }
    assert.ok(g.over);
    assert.equal(canReroll(g), false);
    const k = g.turn;
    endTurn(g);
    assert.equal(g.turn, k);
    assert.equal(g.players[k].throws, 1);
  }
});

test('Iudicium braucht zwei U und zwei I auf verschiedenen Buchstabenplätzen', () => {
  assert.deepEqual(vowelSlots('Iudicium').map((x) => x.at), [1, 3, 5, 6]);
  assert.deepEqual(wordVowels('Iudicium'), ['u', 'i', 'i', 'u']);
  const fehlt = (wurf) => missingVowels('Iudicium', wurf.flatMap((p, d) => dieFace(d, p)));
  assert.deepEqual(fehlt([3, 4, 4]), ['i']);
  assert.deepEqual(fehlt([4, 3, 4]), ['i']);
  assert.deepEqual(fehlt([4, 4, 3]), []);
});

test('Selbst lesen: Buchstabenplätze aller 864 Würfe und alle 56 Tugenden', () => {
  const faces = ['a ei oua eiou aeiou aeioua', 'e io uae ioua eioua eiouae', 'i ou aei ouae iouae iouaei'].map((s) => s.split(' '));
  const ok = new Set();
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) for (let t = 0; t < 4; t++) {
    const g = newGame({ mode: 'vokal', read: true });
    const r = throwDice(g, seq(pip(a), pip(b), pip(c), side(t), 0, 0, 0));
    const v = VIRTUES[r.v], word = v.la.toLowerCase();
    assert.deepEqual([a, b, c].sort(), v.dice);
    const cons = TETRA[t].some((x) => word.includes(x));
    if (r.v === KARITAS) {
      assert.equal(r.ok, cons);
      assert.ok(!r.pending);
    } else {
      const pool = faces[0][a - 1] + faces[1][b - 1] + faces[2][c - 1];
      const vowels = word.replace(/^[iv](?=[aeiou])/, '').replaceAll('v', 'u').replace(/[^aeiou]/g, '');
      const fits = [...vowels].every((x) => pool.split(x).length >= vowels.split(x).length);
      assert.equal(r.pending, true);
      assert.equal(claimRead(g), cons && fits, v.la);
    }
    if (r.ok) ok.add(v.i);
  }
  assert.equal(ok.size, 56);
});
