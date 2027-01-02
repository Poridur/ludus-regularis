// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later
import './compat.js';
import { VIRTUES, WREATHS, KARITAS, BY_SUM, diceLabel } from './virtues.js';
import {
  DEFAULT_SETUP, TETRA, dieFace, vowelSlots, wordVowels, newGame, throwDice, reroll, canReroll, endTurn, tally, ranking,
  bestReroll, valueOf, claimRead, passRead, isBlank, karitasHit, rerollPreview,
} from './logic.js';
import { Sound } from './sound.js';
import { t, lang, setLang, detectLang } from './i18n.js';
import { VIRTUE_TEXT } from './virtues-i18n.js';
import { RULES_HTML } from './rules-i18n.js';
import { createDice3d, supports3d } from './dice3d.js';
import { COLORS, ringGeometry, drawRing, drawSegHighlight, segFlash, hitSegment, segAngle, drawCube, drawTetra, drawNeedle } from './render.js';

const STORE_KEY = 'tugendspiel.v1';
const MODE_NAME = new Proxy({}, { get: (o, k) => t('modeName')[k] });
const TOP_N = 10;

// ---------- Zustand ----------
function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { s = null; }
  if (!s || typeof s !== 'object') s = {};
  const setup = Object.assign({}, DEFAULT_SETUP, s.setup);
  if (['summe', 'augen', 'vokal', 'rad'].indexOf(setup.mode) < 0) setup.mode = DEFAULT_SETUP.mode;
  const game = s.game && Array.isArray(s.game.owner) && s.game.owner.length === 56 && s.game.v === 2 ? s.game : null;
  return {
    settings: Object.assign({ sound: true, german: false, fast: false, blanks: true, watch: false, lang: null, dice3d: true }, s.settings),
    setup,
    game,
    phase: s.phase,
    blankRun: s.blankRun || 0,
    shown: game ? s.shown || null : null,
    scores: s.scores || {},
    games: s.games || 0,
    seenRules: !!s.seenRules,
    lastEntry: s.lastEntry || null,
  };
}
const state = load();
const save = () => {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ ...state, phase, blankRun })); } catch (e) { /* voll oder privat: weiterspielen */ }
};
const sound = new Sound(() => state.settings.sound);
// Dialoge immer oben öffnen (der Fokus springt sonst auf den unteren Knopf und scrollt dorthin)
Array.prototype.forEach.call(document.querySelectorAll('dialog'), (d) => {
  const show = d.showModal.bind(d);
  // Fokus auf die Überschrift, damit der Browser nicht zum unteren Knopf scrollt; Lesen beginnt immer oben
  const top = () => { d.scrollTop = 0; const f = d.querySelector('form'); if (f) f.scrollTop = 0; };
  d.showModal = () => {
    show();
    const h = d.querySelector('h2');
    if (h) { h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
    top();
    requestAnimationFrame(top);
    setTimeout(top, 60);
  };
});
const $ = (id) => document.getElementById(id);
// Texte der Tugenden in der gewählten Sprache: Bedeutung, Erläuterung, Gesprächsfrage
const vText = (v, k) => (lang() === 'de' ? [v.de, v.note, v.q][k] : VIRTUE_TEXT[lang()][v.la][k]);
const vMean = (v) => vText(v, 0), vNote = (v) => vText(v, 1), vQ = (v) => vText(v, 2);
const vernacular = () => state.settings.german && lang() !== 'la';
const vName = (i) => (vernacular() ? vMean(VIRTUES[i]) : VIRTUES[i].la);
const wName = (w) => t('wreath')[w.id][0], wRef = (w) => t('wreath')[w.id][1];
const youNames = ['Du', 'You', 'Tu'];
const game = () => state.game;

// shown: was in der Mitte und auf der Karte zu sehen ist (letzter Wurf, auch nach Zugende)
// phase: roll (Mensch darf würfeln) · cpu · rolling · decide (Nachwurf möglich) · read (selbst lesen) · watch (Computerwurf ansehen) · over
let phase = 'roll';
let rolling = null;  // laufende Wurfanimation
let needle = null;   // Zeiger-Animation beim Rad
let anims = [];
let particles = [];
let timers = [];
let rafPending = false;
let blankRun = state.blankRun;    // Leerwürfe in Folge (zügiger Durchlauf)
let blockedUntil = 0, rollLabel = '', previewAt = 0;
const TAP_GUARD = 650; // ms: ein versehentlicher zweiter Tipp löst nichts Neues aus
let lastRank = 0;
let preview = null;   // Nachwurf-Vorschau { part, hits, of, virtues }
const PART_NAME = new Proxy({}, { get: (o, k) => t('part', +k) });
// Zeitgesteuerte Schritte warten, solange ein Dialog offen ist (Regeln lesen hält das Spiel an).
const later = (fn, ms) => {
  const run = () => (document.querySelector('dialog[open]:not(#over)') ? timers.push(setTimeout(run, 400)) : fn());
  timers.push(setTimeout(run, ms));
};
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ---------- Canvas ----------
const stage = $('stage');
const ringCanvas = $('ring'), rctx = ringCanvas.getContext('2d');
const fx = $('fx'), ctx = fx.getContext('2d');
let L = null;
let ringDirty = true;
const d3 = supports3d() ? createDice3d(stage, { dieFace, tetraLetters: (k) => TETRA[k] }) : null;
const use3d = () => !!d3 && state.settings.dice3d;

function layout() {
  const dpr = window.devicePixelRatio || 1;
  const W = stage.clientWidth, H = stage.clientHeight;
  if (!W || !H) return;
  for (const cv of [ringCanvas, fx]) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const R = Math.min(W, H) / 2 - Math.max(4, Math.min(W, H) * 0.012);
  L = { W, H, G: ringGeometry(W / 2, H / 2, R), dpr, parts: [] };
  ringDirty = true;
  window.__L = L; // für automatisierte Tests
  draw();
}
if (window.ResizeObserver) new ResizeObserver(layout).observe(stage);
else {
  const relayout = () => setTimeout(layout, 50);
  window.addEventListener('resize', relayout);
  window.addEventListener('orientationchange', relayout);
  setTimeout(layout, 0);
}

function requestDraw() {
  if (!rafPending) { rafPending = true; requestAnimationFrame(draw); }
}
const ease = (t) => 1 - Math.pow(1 - t, 3);

// Lage der Würfel in der Mitte
function partRects() {
  const { G } = L, c = G.center, mode = game().setup.mode;
  if (mode === 'rad') return [];
  const n = mode === 'vokal' ? 4 : 3;
  const s = c * (n === 4 ? 0.37 : 0.44), gap = s * 0.2;
  const total = n * s + (n - 1) * gap;
  const y = G.cy - c * 0.18;
  const out = [];
  for (let k = 0; k < n; k++) out.push({ part: k, x: G.cx - total / 2 + s / 2 + k * (s + gap), y, s });
  return out;
}

function draw() {
  rafPending = false;
  if (!L || !game()) return;
  const now = performance.now();
  if (ringDirty) {
    rctx.clearRect(0, 0, L.W, L.H);
    drawRing(rctx, L.G, game().owner, vernacular() ? (i) => vMean(VIRTUES[i]) : null);
    ringDirty = false;
  }
  ctx.clearRect(0, 0, L.W, L.H);
  anims = anims.filter((a) => now - a.start < a.dur);
  for (const a of anims) if (a.under) a.draw((now - a.start) / a.dur, now);
  drawHighlights();
  drawCenter(now);
  for (const a of anims) if (!a.under) a.draw((now - a.start) / a.dur, now);
  drawParticles(now);
  if (anims.length || particles.length || rolling || needle) requestDraw();
}

const revealed = () => state.shown && state.shown.revealed && !rolling && !needle;

function drawHighlights() {
  if (!revealed()) return;
  const sh = state.shown, G = L.G, r = sh.result, g = game();
  const w = Math.max(2, G.R * 0.012);
  if (r.sum) {
    for (const i of BY_SUM[r.sum]) {
      if (r.won.indexOf(i) >= 0) drawSegHighlight(ctx, G, i, { width: w });
      else drawSegHighlight(ctx, G, i, { color: 'rgba(255,240,210,0.8)', dashed: true, width: w * 0.6 });
    }
  } else drawSegHighlight(ctx, G, r.v, { color: r.ok ? '#ffe7a3' : 'rgba(255,240,210,0.85)', width: w });
  if (r.ok && g.setup.scoring === 'points' && r.union >= 0) drawSegHighlight(ctx, G, r.union, { width: w * 0.7 });
  if (preview && phase === 'decide') for (const i of preview.virtues) drawSegHighlight(ctx, G, i, { color: '#9fe0b8', width: w * 0.9 });
}

function faceFor(part, roll, mode) {
  if (part === 3) return { tetra: TETRA[roll.tetra] };
  const p = roll.dice[part];
  return mode === 'vokal' ? { letters: dieFace(part, p) } : { pips: p };
}

function drawCenter(now) {
  const g = game(), G = L.G, c = G.center, mode = g.setup.mode, sh = state.shown;
  if (mode === 'rad') {
    let ang;
    if (needle) {
      const t = Math.min(1, (now - needle.start) / needle.dur);
      ang = needle.from + (needle.to - needle.from) * ease(t);
      const seg = Math.round((ang + Math.PI / 2) / ((Math.PI * 2) / 56));
      if (seg !== needle.lastSeg) { needle.lastSeg = seg; if (t < 0.97 && needle.dur > 400) sound.tick(); }
      if (t >= 1) { needle = null; later(onRolled, 0); }
    } else ang = sh && sh.roll ? segAngle(sh.roll.wheel) : -Math.PI / 2;
    drawNeedle(ctx, G, ang);
    if (d3) d3.hide(); // beim Rad keine Würfel
  } else {
    L.parts = partRects();
    const roll = sh && sh.roll;
    const canPick = phase === 'decide' && !g.players[g.turn].cpu;
    for (const r of L.parts) {
      let face, rot = 0, x = r.x, y = r.y;
      if (rolling && rolling.parts.indexOf(r.part) >= 0) {
        const t = (now - rolling.start) / rolling.dur;
        const tick = Math.floor((now - rolling.start) / 75) + r.part * 7;
        const rnd = (k) => { const v = Math.sin(tick * 12.9898 + k * 78.233 + r.part) * 43758.5453; return v - Math.floor(v); };
        face = r.part === 3 ? { tetra: TETRA[Math.floor(rnd(1) * 4)] }
          : mode === 'vokal' ? { letters: dieFace(r.part, 1 + Math.floor(rnd(1) * 6)) } : { pips: 1 + Math.floor(rnd(1) * 6) };
        const amp = (1 - Math.min(1, t)) * r.s * 0.12;
        rot = (rnd(2) - 0.5) * 0.9 * (1 - t);
        x += (rnd(3) - 0.5) * amp * 2;
        y += (rnd(4) - 0.5) * amp * 2 - Math.sin(Math.min(1, t) * Math.PI) * r.s * 0.18;
      } else if (roll) face = faceFor(r.part, roll, mode);
      else face = r.part === 3 ? { tetra: null } : {};
      if (use3d()) continue;
      if (r.part === 3) drawTetra(ctx, x, y, r.s, face.tetra, { rot, glow: canPick ? 0.85 : 0 });
      else drawCube(ctx, x, y, r.s, { pips: face.pips, letters: face.letters, rot, glow: canPick ? 0.85 : 0 });
    }
    if (use3d()) {
      const vals = roll ? [roll.dice[0], roll.dice[1], roll.dice[2], roll.tetra] : [null, null, null, null];
      if (d3.update(now, mode, L.parts, vals, canPick, G)) requestDraw();
    } else if (d3) d3.hide();
  }
  // 3D: Die Mitte ist eine Würfelschale; unten liegt erhöht die Tafel mit dem Tugendnamen
  if (mode !== 'rad' && use3d()) drawPlaque(ctx, G);
  // Kurzer Titel unter den Würfeln; alles Weitere steht auf der Karte
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ty = mode === 'rad' ? G.cy + c * 0.42 : G.cy + c * 0.36;
  if (!sh || !sh.roll) {
    ctx.fillStyle = 'rgba(227,189,103,0.75)';
    ctx.font = `italic ${c * 0.13}px Baskerville, Georgia, serif`;
    ctx.fillText(mode === 'rad' ? t('tapSpin') : t('tapRoll'), G.cx, ty);
    return;
  }
  if (!revealed()) return;
  const r = sh.result;
  let text = r.sum ? t('sum', r.sum) : vName(r.v);
  let fs = c * 0.19;
  ctx.font = `italic ${fs}px Baskerville, Georgia, serif`;
  const w = ctx.measureText(text).width;
  if (w > c * 1.5) { fs *= (c * 1.5) / w; ctx.font = `italic ${fs}px Baskerville, Georgia, serif`; }
  ctx.fillStyle = r.ok ? '#fbe6a8' : 'rgba(248,239,217,0.7)';
  ctx.fillText(text, G.cx, ty);
  // darunter die Übersetzung (zum Lernen), nicht auf Latein und nicht, solange das Lese-Rätsel fragt
  if (!r.sum && lang() !== 'la' && phase !== 'quiz') {
    const sub = vernacular() ? VIRTUES[r.v].la : vMean(VIRTUES[r.v]);
    let ss = c * 0.1;
    ctx.font = `${ss}px Baskerville, Georgia, serif`;
    const sw = ctx.measureText(sub).width;
    if (sw > c * 1.4) { ss *= (c * 1.4) / sw; ctx.font = `${ss}px Baskerville, Georgia, serif`; }
    ctx.fillStyle = 'rgba(248,239,217,0.62)';
    ctx.fillText(sub, G.cx, ty + fs * 0.5 + ss * 0.95);
  }
}

function drawPlaque(c, G) {
  const r = G.center, y = G.cy + r * 0.22, a = Math.asin(0.22);
  c.save();
  c.beginPath();
  c.arc(G.cx, G.cy, r, a, Math.PI - a);
  c.closePath();
  c.fillStyle = 'rgba(255,230,180,0.06)';
  c.fill();
  // Kante: oben ein heller Grat, darüber ein schmaler Schatten in der Schale
  const half = Math.sqrt(1 - 0.22 * 0.22) * r;
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = Math.max(2, r * 0.025);
  c.beginPath(); c.moveTo(G.cx - half * 0.97, y - c.lineWidth * 0.6); c.lineTo(G.cx + half * 0.97, y - c.lineWidth * 0.6); c.stroke();
  c.strokeStyle = 'rgba(227,189,103,0.45)';
  c.lineWidth = Math.max(1, r * 0.008);
  c.beginPath(); c.moveTo(G.cx - half, y); c.lineTo(G.cx + half, y); c.stroke();
  c.restore();
}

// ---------- Ergebniskarte ----------
function statusText(sh) {
  const r = sh.result, g = game(), who = g.players[sh.k].name, solo = g.players.length === 1;
  const humans = g.players.filter((p) => !p.cpu).length;
  const me = !g.players[sh.k].cpu && humans === 1;
  if (r.pending) return t('pending');
  if (r.ok) {
    const n = r.won.length;
    const what = n > 1 ? t('nVirtues', n) : t('won');
    let s = solo || me ? (n > 1 ? t('youWonN', n) : t('youWon')) : `${who}: ${what}`;
    if (r.union >= 0) s += t('unionWith', vName(r.union));
    return s;
  }
  const pre = solo || me ? '' : `${who}: `;
  switch (r.reason) {
    case 'taken': return r.sum ? `${pre}${t('allTaken')}` : `${pre}${t('takenBy', g.players[g.owner[r.v]].name)}`;
    case 'own': return `${pre}${solo || me ? t('ownYou') : t('ownThey')}`;
    case 'vowels': return `${pre}${t('vowelsMissing', r.missing.join(' '))}`;
    case 'consonant': return `${pre}${t('noCons')}`;
    case 'passed': return `${pre}${t('passed')}`;
    case 'overlooked': return t('overlooked', who);
    default: return '';
  }
}

function updateCard() {
  const sh = state.shown, $n = $('c-name'), $s = $('c-sub'), $st = $('c-status'), $no = $('c-note');
  $n.className = 'c-name';
  $no.className = 'c-note';
  if (!sh || !sh.roll || !revealed()) {
    const g = game();
    $n.textContent = sh && sh.roll ? '…' : '';
    $s.textContent = '';
    $st.textContent = '';
    $no.textContent = !sh || !sh.roll ? introText(g) : '';
    return;
  }
  const r = sh.result, g = game();
  if (r.sum) {
    const names = (r.ok ? r.won : BY_SUM[r.sum]).map(vName);
    $n.textContent = names.join(', ');
    $s.textContent = t('sum', r.sum);
  } else {
    const v = VIRTUES[r.v];
    $n.textContent = vName(r.v);
    $s.textContent = `${vernacular() ? v.la : vMean(v)} · ${diceLabel(v)} · ${v.pts}`;
  }
  if (phase === 'quiz') {
    // Bedeutung nicht verraten, solange gefragt wird
    $n.textContent = r.won.map((i) => VIRTUES[i].la).join(', ');
    $s.textContent = r.sum ? t('sum', r.sum) : '';
  }
  if (!r.ok) $n.className = 'c-name miss';
  $st.textContent = statusText(sh);
  $st.style.color = r.ok ? '#fff3cf' : '';
  let note = '';
  if (r.ok && r.won.length === 1) note = vNote(VIRTUES[r.won[0]]);
  if (sh.roll.karitas2 && r.v === KARITAS && !r.pending) {
    const k2 = sh.roll.karitas2.map((p, d) => dieFace(d, p).join(' ')).join(' · ');
    note = t('karitas2', k2, karitasHit(sh.roll.karitas2));
  }
  if (r.reason === 'passed') note = readSolution(r.v, sh.roll);
  $no.textContent = phase === 'quiz' ? '' : note;
  if (r.reason === 'passed') $no.className = 'c-note c-hint';
  // Gesprächsfrage zur gewonnenen Tugend (nur für Menschen)
  if (r.ok && g.setup.talk && !g.players[sh.k].cpu && r.won.length && phase !== 'quiz') {
    $no.textContent = vQ(VIRTUES[sh.focus !== undefined ? sh.focus : r.won[0]]);
    $no.className = 'c-note c-q';
  }
  if (phase === 'decide') {
    $no.className = 'c-note c-hint';
    if (preview) {
      const names = preview.virtues.map(vName);
      const more = names.length > 6 ? ` … (+${names.length - 6})` : '';
      $st.textContent = g.setup.mode === 'rad'
        ? t('rerollWheel', preview.virtues.length)
        : t('rerollPart', PART_NAME[preview.part], fmtHits(preview.hits), preview.of);
      $no.textContent = names.length ? names.slice(0, 6).join(', ') + more : t('nothing');
    } else $no.textContent = t('tapDie');
  }
}
const fmtHits = (h) => String(h).replace('.', t('decimal'));

function introText(g) {
  const m = g.setup.mode;
  return t('intro')[m === 'vokal' && g.setup.read ? 'vokalRead' : m];
}

// Eine mögliche Lesung zeigen (nach dem Passen auf einen lesbaren Wurf)
function readSolution(v, roll) {
  const word = VIRTUES[v].la;
  const cons = TETRA[roll.tetra].filter((c) => word.toLowerCase().indexOf(c) >= 0);
  return t('readSolution', wordVowels(word).join(' '), cons.join(t('or')));
}

// ---------- Effekte ----------
function burstAt(i, color) {
  const G = L.G, a = segAngle(i), rm = (G.rim + G.r1) / 2;
  const x = G.cx + Math.cos(a) * rm, y = G.cy + Math.sin(a) * rm, now = performance.now();
  for (let k = 0; k < 16; k++) {
    const ang = Math.random() * Math.PI * 2, sp = (0.04 + Math.random() * 0.12) * G.R / 200;
    particles.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t0: now, life: 600 + Math.random() * 400,
      size: G.R * (0.008 + Math.random() * 0.012), color: Math.random() < 0.5 ? '#f6dc95' : color });
  }
}
function drawParticles(now) {
  particles = particles.filter((p) => now - p.t0 < p.life);
  for (const p of particles) {
    const t = now - p.t0, k = t / p.life;
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = p.color;
    const s = p.size * (1 - k * 0.5);
    ctx.fillRect(p.x + p.vx * t - s / 2, p.y + p.vy * t - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}
function flashSeg(i, color) {
  anims.push({ start: performance.now(), dur: 900, under: true, draw: (t) => segFlash(ctx, L.G, i, color, 0.85 * (1 - ease(t))) });
}
function popText(text, color) {
  const G = L.G, size = G.center * 0.15;
  anims.push({
    start: performance.now(), dur: 1500,
    draw: (t) => {
      ctx.save();
      ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.font = `italic 600 ${size * (t < 0.12 ? 0.6 + t / 0.3 : 1)}px Baskerville, Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const y = G.cy - G.center * 0.66 - ease(t) * G.center * 0.1;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(text, G.cx, y + size * 0.06);
      ctx.fillStyle = color; ctx.fillText(text, G.cx, y);
      ctx.restore();
    },
  });
}
function celebrate(sh) {
  const r = sh.result;
  ringDirty = true;
  for (const i of r.won) { flashSeg(i, '#fff6d6'); burstAt(i, COLORS[sh.k]); }
  if (r.union >= 0) { sound.union(); popText(t('unionPop'), '#fbe6a8'); }
  else sound.gain();
  for (const w of r.wreaths || []) popText(t('wreathPop', wName(w)), '#fbe6a8');
}

// ---------- Zugablauf ----------
const fastRun = () => state.settings.blanks && blankRun > 0;
// Menschen würfeln nur im Spiel allein von selbst weiter. Mit Computern oder anderen Menschen wirft jeder selbst,
// auch wenn der Zug davor ein Leerwurf war (sonst würde der eigene Zug scheinbar übersprungen).
const autoHuman = () => fastRun() && game().players.length === 1;
const cpuDelay = () => (fastRun() ? 120 : state.settings.fast ? 350 : 800);
const pauseDelay = () => (fastRun() ? 250 : state.settings.fast ? 650 : 1400);

function startTurn(delay) {
  const g = game();
  if (g.over) return toOver();
  if (g.players[g.turn].cpu) {
    phase = 'cpu';
    later(doRoll, (delay || 0) + cpuDelay());
  } else if (autoHuman()) {
    // Lauf von Leerwürfen: auch Menschen würfeln von selbst weiter, bis ein Wurf trifft
    phase = 'cpu';
    later(() => { phase = 'roll'; doRoll(); }, (delay || 0) + 120);
  } else phase = 'roll';
  updateUI();
}

function animateRoll(parts) {
  const fast = fastRun();
  if (game().setup.mode === 'rad') {
    const sh = state.shown;
    const cur = sh.prevWheel !== undefined ? segAngle(sh.prevWheel) : -Math.PI / 2;
    let to = segAngle(sh.roll.wheel);
    while (to < cur + (fast ? Math.PI * 0.5 : Math.PI * 4)) to += Math.PI * 2;
    needle = { start: performance.now(), dur: fast ? (blankRun >= 3 ? 250 : 500) : state.settings.fast ? 1200 : 2200, from: cur, to, lastSeg: -1 };
  } else {
    let dur = fast ? (blankRun >= 3 ? 90 : 260) : state.settings.fast ? 450 : 700;
    // 3D: Der Wurf wird vorab gerechnet; Dauer und Aufpralle (für den Ton) ergeben sich aus der Physik
    const thrown = use3d() && L ? d3.roll(game().setup.mode, parts, partRects(), L.G, { quick: fast, quickDur: dur, speed: state.settings.fast ? 1.5 : 1 }) : null;
    if (thrown) dur = thrown.dur;
    rolling = { parts, start: performance.now(), dur };
    if (fast) sound.tick();
    else if (thrown) sound.knocks(thrown.hits);
    else sound.rattle(state.settings.fast ? 5 : 8);
    later(() => { rolling = null; if (!fast && !thrown) sound.land(); showAutomaticReading(); }, dur);
  }
  updateCard();
  requestDraw();
}

function showRoll(prevWheel) {
  const g = game();
  state.shown = { roll: g.roll, result: g.result, k: g.turn, revealed: false, prevWheel };
}

function doRoll() {
  if (phase !== 'roll' && phase !== 'cpu') return;
  sound.unlock();
  const g = game();
  const prevWheel = state.shown && state.shown.roll ? state.shown.roll.wheel : undefined;
  phase = 'rolling';
  throwDice(g);
  showRoll(prevWheel);
  save();
  updateUI();
  animateRoll([0, 1, 2, 3]);
}

function doReroll(part) {
  if (phase !== 'decide' && phase !== 'cpu') return;
  const g = game();
  const prevWheel = state.shown.roll.wheel;
  phase = 'rolling';
  preview = null;
  reroll(g, part);
  showRoll(prevWheel);
  save();
  updateUI();
  animateRoll([part]);
}

// Beim automatischen Lesen kurz dieselbe Zuordnung wie in der Lösung zeigen.
function showAutomaticReading() {
  const g = game(), r = g.result;
  if (g.setup.mode !== 'vokal' || g.setup.read || g.players[g.turn].cpu || r.v === KARITAS
      || (!r.ok && r.reason !== 'vowels' && r.reason !== 'consonant')) return onRolled();
  startReading();
  markReading();
  $reader.classList.add('auto');
  $reader.hidden = false;
  later(() => { reading = null; onRolled(); }, state.settings.fast ? 1000 : 2000);
}

function onRolled() {
  const g = game(), sh = state.shown;
  sh.revealed = true;
  const r = sh.result;
  if (isBlank(g)) blankRun++;
  else blankRun = 0;
  // Beim Laden während des Wurfs ist das Brett noch nicht vermessen.
  if (L) {
    if (r.ok) celebrate(sh);
    else if (!r.pending && !fastRun()) sound.miss();
  }
  // Auf Wunsch hält das Spiel nach jedem Computerwurf an, bis man ihn angesehen hat.
  if (g.players[sh.k].cpu && state.settings.watch && g.players.some((p) => !p.cpu)) { phase = 'watch'; updateUI(); return; }
  continueAfterGain();
  updateUI();
}

// Lese-Rätsel: Nach einem Gewinn darf ein Mensch die Bedeutung erraten, dann geht es weiter.
function continueAfterGain(stage) {
  const g = game(), r = g.result, sh = state.shown;
  const human = r && r.ok && r.won.length && !g.players[sh.k].cpu;
  // bei mehreren Gewinnen (Summe) eine davon für Quiz und Frage
  if (human && sh.focus === undefined) sh.focus = r.won[Math.floor(Math.random() * r.won.length)];
  if (human && !stage && g.setup.learn) return startQuiz(sh.focus);
  if (human && (stage || 0) < 2 && g.setup.talk) { sh.talkPending = false; phase = 'talk'; updateUI(); return; }
  afterResult();
}
function startQuiz(i) {
  phase = 'quiz';
  const g = game(), k = g.turn, v = VIRTUES[i];
  const sh = state.shown;
  if (!sh.options) {
    const others = VIRTUES.filter((x) => x.i !== i && vMean(x) !== vMean(v));
    const pick = [];
    while (pick.length < 2) { const o = others[Math.floor(Math.random() * others.length)]; if (pick.indexOf(o) < 0) pick.push(o); }
    sh.options = pick.concat(v).sort(() => Math.random() - 0.5).map((o) => o.i);
  }
  const opts = sh.options.map((j) => VIRTUES[j]);
  const box = $('c-quiz');
  box.innerHTML = '';
  const q = document.createElement('div'); q.className = 'q'; q.textContent = game().result.won.length > 1 ? t('quizMany', v.la) : t('quizOne', v.la);
  box.appendChild(q);
  opts.forEach((o) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = vMean(o);
    b.addEventListener('click', () => {
      if (phase !== 'quiz') return;
      const ok = o === v;
      const pl = g.players[k];
      pl.quiz = pl.quiz || { right: 0, asked: 0 };
      pl.quiz.asked++;
      if (ok) { pl.quiz.right++; sound.tick(); } else sound.miss();
      Array.prototype.forEach.call(box.querySelectorAll('button'), (x) => {
        if (x.textContent === vMean(v)) x.className = 'right'; else if (x === b) x.className = 'wrong';
      });
      phase = 'cpu';
      sh.talkPending = g.setup.talk;
      save();
      later(() => { box.hidden = true; continueAfterGain(1); updateUI(); }, ok ? 700 : 1400);
    });
    box.appendChild(b);
  });
  box.hidden = false;
}

function afterResult() {
  const g = game();
  if (g.over) { phase = 'cpu'; return later(toOver, pauseDelay()); }
  const r = g.result;
  if (r.pending) { phase = 'read'; startReading(); updateUI(); return; }
  if (canReroll(g)) {
    if (g.players[g.turn].cpu) {
      phase = 'cpu';
      const b = bestReroll(g);
      if (b.part !== null) later(() => doReroll(b.part), cpuDelay() + 300);
      else later(finishTurn, pauseDelay());
    } else {
      phase = 'decide';
      preview = g.setup.mode === 'rad' ? rerollPreview(g, 0) : null;
    }
    updateUI();
    return;
  }
  finishTurn(true);
}

function finishTurn(fromResult) {
  const g = game();
  preview = null;
  endTurn(g);
  if (g.over) { phase = 'cpu'; updateUI(); return later(toOver, pauseDelay()); }
  save();
  const next = g.players[g.turn];
  if (next.cpu || autoHuman()) startTurn(fromResult === true ? Math.max(0, pauseDelay() - cpuDelay()) : 0);
  else {
    phase = 'roll';
    updateUI();
  }
}

function toOver() {
  const g = game();
  if (phase === 'over') return;
  phase = 'over';
  blankRun = 0;
  if (!g.counted) {
    g.counted = true;
    state.games++;
    if (g.players.length === 1) recordSolo();
  }
  save();
  updateUI();
  showEnd();
}

// ---------- Selbst lesen ----------
let reading = null;
const $reader = $('reader'), $card = $('card');

function startReading() {
  $reader.classList.remove('auto');
  const sh = state.shown, word = VIRTUES[sh.result.v].la;
  reading = { word, slots: vowelSlots(word).map((s) => ({ at: s.at, v: s.v, by: null })), cons: null, letters: [] };
  const box = $('r-letters');
  box.innerHTML = '';
  for (let d = 0; d < 4; d++) {
    const grp = document.createElement('div');
    grp.className = 'r-group' + (d === 3 ? ' tetra' : '');
    const letters = d === 3 ? TETRA[sh.roll.tetra] : dieFace(d, sh.roll.dice[d]);
    letters.forEach((ch, j) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'r-letter';
      b.textContent = d === 3 ? ch : ch === 'u' ? 'v' : ch;
      b.setAttribute('aria-label', `${d === 3 ? t('consonant') : t('vowel')} ${ch}`);
      const id = `${d}-${j}`;
      b.addEventListener('click', () => pickLetter(id, d === 3, ch, b));
      grp.appendChild(b);
      reading.letters.push({ id, b, ch });
    });
    box.appendChild(grp);
  }
  if (sh.selection) {
    reading.cons = sh.selection.cons;
    reading.slots.forEach((slot, i) => { slot.by = sh.selection.by[i]; });
  }
  $('r-msg').textContent = '';
  $('r-pass').hidden = false;
  $('r-read').textContent = t('read');
  renderWord();
}

function pickLetter(id, isCons, ch, btn) {
  if (phase !== 'read' || !reading) return;
  sound.unlock();
  const slot = reading.slots.find((s) => s.by === id);
  if (slot) slot.by = null;
  else if (reading.cons === id) reading.cons = null;
  else if (isCons) {
    if (reading.word.toLowerCase().indexOf(ch) >= 0) reading.cons = id;
    else return shake(btn);
  } else {
    const free = reading.slots.find((s) => s.v === ch && !s.by);
    if (free) free.by = id; else return shake(btn);
  }
  state.shown.selection = { cons: reading.cons, by: reading.slots.map((s) => s.by) };
  save();
  sound.tick();
  renderWord();
}
function shake(btn) {
  btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
  sound.miss();
}

function renderWord() {
  const w = reading.word, box = $('r-word');
  box.innerHTML = '';
  const consCh = reading.cons ? reading.letters.find((l) => l.id === reading.cons).b.textContent : null;
  let consShown = false;
  for (let k = 0; k < w.length; k++) {
    const slot = reading.slots.find((s) => s.at === k);
    const span = document.createElement('span');
    if (slot) {
      span.className = 'gap' + (slot.by ? '' : ' empty');
      span.textContent = slot.by ? w[k] : '·';
    } else {
      span.textContent = w[k];
      if (consCh && !consShown && w[k].toLowerCase() === consCh) { span.className = 'cons'; consShown = true; }
    }
    box.appendChild(span);
  }
  const mark = document.createElement('span');
  mark.className = 'cmark' + (reading.cons ? ' ok' : '');
  mark.textContent = reading.cons ? `+ ${consCh}` : t('plusCons');
  box.appendChild(mark);
  for (const l of reading.letters) l.b.classList.toggle('used', reading.slots.some((s) => s.by === l.id) || reading.cons === l.id);
  $('r-read').disabled = !(reading.cons && reading.slots.every((s) => s.by));
}

$('r-read').addEventListener('click', () => {
  if (phase === 'solution') { phase = 'cpu'; reading = null; afterResult(); updateUI(); return; }
  if (phase !== 'read') return;
  const g = game();
  phase = 'cpu';
  reading = null;
  if (claimRead(g)) celebrate(state.shown);
  save();
  continueAfterGain();
  updateUI();
});
$('r-pass').addEventListener('click', () => {
  if (phase !== 'read') return;
  const g = game();
  phase = 'cpu';
  passRead(g);
  sound.miss();
  save();
  if (g.setup.learn) return showSolution();
  reading = null;
  afterResult();
  updateUI();
});

// Lese-Rätsel: nach dem Passen die richtigen Buchstaben zeigen (oder bestätigen, dass nichts ging)
function showSolution() {
  phase = 'solution';
  markReading();
  $('r-pass').hidden = true;
  $('r-read').disabled = false;
  $('r-read').textContent = t('next');
  updateUI();
}

function markReading() {
  const r = game().result;
  const readable = r.ok || r.readable;
  const used = [];
  for (const slot of reading.slots) {
    const l = reading.letters.find((x) => x.id[0] !== '3' && used.indexOf(x) < 0 && x.ch === slot.v);
    slot.by = l ? l.id : null;
    if (l) used.push(l);
  }
  const c = reading.letters.find((x) => x.id[0] === '3' && reading.word.toLowerCase().indexOf(x.ch) >= 0);
  reading.cons = c ? c.id : null;
  renderWord();
  if (c) used.push(c);
  for (const l of reading.letters) { l.b.disabled = true; l.b.classList.toggle('sol', used.includes(l)); }
  if (!game().setup.read) {
    $('r-msg').textContent = r.ok ? t('autoRead') : statusText(state.shown);
    return;
  }
  $('r-msg').textContent = readable ? t('solReadable')
    : r.reason === 'vowels' ? t('solVowels', r.missing.join(', ')) : t('solCons');
}

// ---------- Oberfläche ----------
const $roll = $('btn-roll'), $skip = $('btn-skip'), $hint = $('roll-hint'), $status = $('status'), $players = $('players');

function updateUI() {
  const g = game();
  if (!g) return;
  // Auch Pausen vor dem Enddialog gehören noch zum laufenden Wurf.
  if (g.result && phase !== 'rolling') {
    state.shown.part = preview ? preview.part : null;
    save();
  }
  const s = g.setup, cur = g.players[g.turn];
  const owned = g.owner.filter((o) => o >= 0).length;
  let endTxt;
  if (s.end === 'sext') endTxt = t('throwOf', Math.min(s.rounds, Math.max(1, cur.throws + (g.result ? 0 : 1))), s.rounds);
  else if (s.end === 'target') endTxt = t('targetN', s.target);
  else endTxt = t('takenN', owned);
  $status.textContent = `${MODE_NAME[s.mode]} · ${endTxt}`;
  // Spieler
  $players.innerHTML = '';
  g.players.forEach((p, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (k === g.turn && phase !== 'over' ? ' active' : '');
    b.innerHTML = '<span class="dot"></span><span class="nm"></span><span class="cpu"></span><span class="val"></span>';
    b.querySelector('.dot').style.background = COLORS[k];
    b.querySelector('.nm').textContent = p.name;
    b.querySelector('.cpu').textContent = p.cpu ? '· PC' : '';
    const t = tally(p.owned, s);
    b.querySelector('.val').textContent = t.value + (s.scoring === 'count' && t.karitas ? '♥' : '');
    b.addEventListener('click', () => showPlayer(k));
    $players.appendChild(b);
  });
  // Lesen ersetzt Karte und Würfelknopf
  const isReading = phase === 'read' || phase === 'solution';
  $reader.hidden = !isReading && !(phase === 'rolling' && reading);
  $card.hidden = isReading;
  $roll.parentNode.style.display = isReading ? 'none' : '';
  // Knöpfe
  const rad = s.mode === 'rad';
  $skip.hidden = true;
  $roll.disabled = false;
  let hint = '';
  if (phase === 'over') { $roll.textContent = t('again'); hint = t('overHint'); }
  else if (phase === 'talk') { $roll.textContent = t('next'); hint = t('talkHint'); }
  else if (phase === 'watch') { $roll.textContent = t('next'); hint = t('watchHint', g.players[state.shown.k].name); }
  else if (phase === 'decide') {
    if (rad) { $roll.textContent = t('spinAgain'); $skip.hidden = false; hint = t('spinAgainHint'); }
    else if (preview) { $roll.textContent = t('throwPartAgain', PART_NAME[preview.part]); $skip.hidden = false; hint = t('otherDie'); }
    else { $roll.textContent = t('next'); hint = s.mode === 'vokal' ? t('rerollHintVokal') : t('rerollHint'); }
  } else if (phase === 'roll') {
    $roll.textContent = rad ? t('spin') : t('roll');
    if (g.players.filter((p) => !p.cpu).length > 1) { $roll.textContent = `${cur.name}: ${$roll.textContent}`; hint = t('passDevice', cur.name); }
  } else if (!isReading) {
    $roll.disabled = true;
    $roll.textContent = cur.cpu ? (rad ? t('spinning') : t('rolling')) : (rad ? t('spin') : t('roll'));
    if (fastRun()) hint = t('blankRun', blankRun);
    else if (cur.cpu && g.players.length > 1) hint = t('turnOf', cur.name);
  }
  // Ändert der Knopf seine Bedeutung, kurz sperren: Doppeltipp löst nicht gleich die nächste Aktion aus
  const label = $roll.disabled ? '' : $roll.textContent;
  if (label && label !== rollLabel) blockedUntil = Math.max(blockedUntil, performance.now() + TAP_GUARD);
  rollLabel = label;
  $hint.textContent = hint;
  updateCard();
  holdBar();
  requestDraw();
}

// Hochformat: Die Leiste unter dem Brett wächst nur, damit das Brett nicht bei jedem Text die Größe ändert.
const $bar = document.querySelector('.bar');
let barMax = 0, barW = 0;
function holdBar() {
  if (window.matchMedia && window.matchMedia('(min-aspect-ratio: 5/4)').matches) { $bar.style.minHeight = ''; barMax = 0; return; }
  if (window.innerWidth !== barW) { barW = window.innerWidth; barMax = 0; $bar.style.minHeight = ''; }
  const h = $bar.offsetHeight;
  if (h > barMax) { barMax = h; $bar.style.minHeight = h + 'px'; }
}

$roll.addEventListener('click', () => {
  sound.unlock();
  if (performance.now() < blockedUntil) return;
  if (phase === 'over') return restartSame();
  if (phase === 'talk') { phase = 'cpu'; afterResult(); return updateUI(); }
  if (phase === 'watch') { phase = 'cpu'; continueAfterGain(); return updateUI(); }
  if (phase === 'decide') {
    if (game().setup.mode === 'rad') return doReroll(0);
    if (preview) return doReroll(preview.part);
    phase = 'cpu';
    return finishTurn(false);
  }
  if (phase === 'roll') doRoll();
});
$skip.addEventListener('click', () => { if (performance.now() < blockedUntil) return; if (phase === 'decide') { phase = 'cpu'; finishTurn(false); } });

// Tippen aufs Brett: Würfel für den Nachwurf, Felder für die Tugend, Mitte zum Würfeln
fx.addEventListener('click', (e) => {
  sound.unlock();
  if (!L || !game()) return;
  const rect = fx.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  const G = L.G;
  if (phase === 'decide') {
    for (const r0 of L.parts) {
      const r = (use3d() && d3.pos(r0.part)) ? { ...r0, ...d3.pos(r0.part) } : r0;
      if (Math.abs(x - r.x) >= r.s * 0.65 || Math.abs(y - r.y) >= r.s * 0.65) continue;
      // erster Tipp: Vorschau, zweiter Tipp auf denselben Würfel: werfen
      if (preview && preview.part === r.part) {
        if (performance.now() - previewAt < TAP_GUARD) return; // Doppeltipp zeigt nur die Vorschau
        return doReroll(r.part);
      }
      preview = rerollPreview(game(), r.part);
      previewAt = performance.now();
      sound.tick();
      return updateUI();
    }
  }
  const seg = hitSegment(G, x, y);
  if (seg >= 0) return showVirtue(seg);
  if (Math.hypot(x - G.cx, y - G.cy) < G.center && phase === 'roll' && performance.now() >= blockedUntil) doRoll();
});

// ---------- Neue Partie ----------
function startGame(setup) {
  clearTimers();
  rolling = null; needle = null; anims = []; particles = []; blankRun = 0; reading = null; preview = null;
  $('c-quiz').hidden = true;
  state.setup = JSON.parse(JSON.stringify(setup));
  state.game = newGame(state.setup);
  state.game.v = 2;
  state.shown = null;
  ringDirty = true;
  save();
  startTurn(300);
}
function restartSame() { startGame(state.setup); }

const $setup = $('setup');
let draft = null;
function openSetup() {
  draft = JSON.parse(JSON.stringify(state.setup));
  spare = { h: [], c: [] };
  renderSetup();
  $setup.returnValue = '';
  $setup.showModal();
}
// Menschen zuerst, dann Computer; Namen bleiben beim Umstellen erhalten (auch beim Zurückstellen).
let spare = { h: [], c: [] };
function syncPlayers() {
  let h = Math.max(1, Math.min(6, draft.humans)), c = Math.max(0, Math.min(3, draft.cpus));
  if (h + c > 6) c = 6 - h;
  draft.humans = h; draft.cpus = c;
  const hs = draft.players.filter((p) => !p.cpu).concat(spare.h), cs = draft.players.filter((p) => p.cpu).concat(spare.c);
  spare = { h: hs.slice(h), c: cs.slice(c) };
  const humans = [], cpus = [];
  for (let k = 0; k < h; k++) humans.push(hs[k] || { name: t('playerN', k + 1), cpu: false });
  if (h === 1 && humans[0].name === t('playerN', 1)) humans[0].name = t('you');
  if (h > 1 && youNames.indexOf(humans[0].name) >= 0) humans[0].name = t('playerN', 1);
  for (let k = 0; k < c; k++) cpus.push(cs[k] || { name: t('cpuNames').find((n) => cs.concat(cpus).every((p) => p.name !== n)), cpu: true });
  draft.players = humans.concat(cpus);
}

function renderSetup() {
  draft.humans = draft.players.filter((p) => !p.cpu).length;
  draft.cpus = draft.players.length - draft.humans;
  const box = $('setup-players');
  box.innerHTML = '';
  draft.players.forEach((p, k) => {
    const row = document.createElement('div');
    row.className = 'prow';
    row.innerHTML = '<span class="dot"></span><input type="text" maxlength="18" autocomplete="off"><span class="kind"></span>';
    row.querySelector('.dot').style.background = COLORS[k];
    const inp = row.querySelector('input');
    inp.value = p.name;
    inp.addEventListener('input', () => { p.name = inp.value; });
    row.querySelector('.kind').textContent = p.cpu ? t('kindCpu') : t('kindHuman');
    box.appendChild(row);
  });
  const humans = draft.humans;
  $('players-hint').textContent = draft.players.length === 1 ? t('hintSolo') : humans > 1 ? t('hintGroup') : t('hintCpu');
  Array.prototype.forEach.call($setup.querySelectorAll('.seg'), (seg) => {
    const name = seg.dataset.name;
    Array.prototype.forEach.call(seg.querySelectorAll('button'), (b) => {
      b.type = 'button';
      b.classList.toggle('on', String(draft[name]) === b.dataset.v);
    });
  });
  const solo = draft.players.length === 1;
  const endSeg = $setup.querySelector('.seg[data-name="end"]');
  endSeg.style.display = solo ? 'none' : '';
  $('opt-rounds').hidden = !(solo || draft.end === 'sext');
  $('opt-target').hidden = solo || draft.end !== 'target';
  $('opt-unions').hidden = draft.scoring !== 'points';
  $('opt-wreaths').parentNode.hidden = draft.scoring !== 'points';
  $('opt-read-row').hidden = draft.mode !== 'vokal';
  $('opt-read').checked = draft.read !== false;
  $('opt-reroll').checked = !!draft.reroll;
  $('opt-wreaths').checked = !!draft.wreaths;
  $('opt-learn').checked = !!draft.learn;
  $('opt-talk').checked = !!draft.talk;
  $('mode-hint').textContent = t('modeHint')[draft.mode];
  const eh = t('endHint');
  $('end-hint').textContent = solo ? eh.solo : draft.end === 'target' && draft.scoring === 'points' ? eh.targetPts : eh[draft.end];
  $('scoring-hint').textContent = t('scoringHint')[draft.scoring === 'points' ? draft.unions : 'count'];
}
$setup.addEventListener('click', (e) => {
  const b = e.target.closest ? e.target.closest('.seg button') : null;
  if (!b) return;
  const name = b.parentNode.dataset.name;
  draft[name] = /^\d+$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v;
  if (name === 'humans' || name === 'cpus') syncPlayers();
  renderSetup();
});
$('opt-read').addEventListener('change', (e) => { draft.read = e.target.checked; });
$('opt-reroll').addEventListener('change', (e) => { draft.reroll = e.target.checked; });
$('opt-wreaths').addEventListener('change', (e) => { draft.wreaths = e.target.checked; });
$('opt-learn').addEventListener('change', (e) => { draft.learn = e.target.checked; });
$('opt-talk').addEventListener('change', (e) => { draft.talk = e.target.checked; });
$setup.addEventListener('close', () => {
  if ($setup.returnValue !== 'start') return;
  draft.players.forEach((p, k) => { p.name = (p.name || '').trim() || (p.cpu ? t('cpuNames')[k % 4] : t('playerN', k + 1)); });
  delete draft.humans; delete draft.cpus;
  startGame(draft);
});

const $confirm = $('confirm');
$('btn-new').addEventListener('click', () => {
  const g = game();
  const running = g && !g.over && g.players.some((p) => p.throws > 0);
  if (!running) return openSetup();
  $confirm.returnValue = '';
  $confirm.showModal();
});
$confirm.addEventListener('close', () => { if ($confirm.returnValue === 'ok') openSetup(); });

// ---------- Dialoge ----------
function showVirtue(i) {
  const v = VIRTUES[i], g = game(), p = VIRTUES[v.partner];
  $('v-name').textContent = v.la;
  $('v-de').textContent = vMean(v);
  $('v-note').textContent = vNote(v);
  const partners = BY_SUM[21 - v.pts].map((k) => VIRTUES[k].la).join(', ');
  const facts = [
    [t('fThrow'), `${diceLabel(v)} · ${t('sum', v.pts)}`],
    [t('fSum21'), partners],
    [t('fCardoso'), p.la],
    [t('fVowels'), wordVowels(v.la).join(' ')],
  ];
  const wr = WREATHS.filter((w) => w.members.indexOf(i) >= 0);
  if (wr.length) facts.push([t('fSeries'), wr.map((w) => `${wName(w)} (${wRef(w)})`).join('; ')]);
  facts.push([t('fOwner'), g && g.owner[i] >= 0 ? g.players[g.owner[i]].name : t('free')]);
  const dl = $('v-facts');
  dl.innerHTML = '';
  for (const [k, val] of facts) {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = val;
    dl.append(dt, dd);
  }
  openOnTop($('virtue'));
}

function showPlayer(k) {
  const g = game(), pl = g.players[k], ta = tally(pl.owned, g.setup), pts = g.setup.scoring === 'points';
  $('p-name').textContent = pl.name;
  const parts = [t('nVirtues', ta.count)];
  if (ta.karitas && !pts) parts.push(t('withKaritas'));
  if (pts) parts.push(t('points', ta.points));
  if (pts && ta.unions.length) parts.push(t('nUnions', ta.unions.length));
  if (ta.wreaths.length) parts.push(t('wreaths', ta.wreaths.map(wName).join(', ')));
  if (g.setup.end === 'sext') parts.push(t('throwsOf', pl.throws, g.setup.rounds));
  $('p-sum').textContent = parts.join(' · ');
  const ul = $('p-list');
  ul.innerHTML = '';
  const mate = {};
  if (pts) for (const [a, b] of ta.unions) { mate[a] = b; mate[b] = a; }
  pl.owned.slice().sort((a, b) => a - b).forEach((i) => {
    const v = VIRTUES[i];
    const li = document.createElement('li');
    li.innerHTML = '<span class="la"></span><span class="de"></span><span class="pt"></span>';
    li.querySelector('.la').textContent = v.la;
    const de = li.querySelector('.de');
    de.textContent = mate[i] !== undefined ? `${vMean(v)}${t('unionWith', VIRTUES[mate[i]].la)}` : vMean(v);
    if (mate[i] !== undefined) de.classList.add('bund');
    li.querySelector('.pt').textContent = v.pts;
    ul.appendChild(li);
  });
  if (!pl.owned.length) { ul.innerHTML = '<li><span class="de"></span></li>'; ul.querySelector('.de').textContent = t('noVirtue'); }
  openOnTop($('player'));
}

function showLexicon() {
  const g = game(), ul = $('lex-list');
  ul.innerHTML = '';
  VIRTUES.forEach((v) => {
    const li = document.createElement('li');
    li.innerHTML = '<span class="own"></span><span class="la"></span><span class="de"></span><span class="pt"></span>';
    const o = g ? g.owner[v.i] : -1;
    li.querySelector('.own').style.background = o >= 0 ? COLORS[o] : 'rgba(227,189,103,.18)';
    li.querySelector('.la').textContent = v.la;
    li.querySelector('.de').textContent = vMean(v);
    li.querySelector('.pt').textContent = `${diceLabel(v)} · ${v.pts}`;
    li.addEventListener('click', () => showVirtue(v.i));
    ul.appendChild(li);
  });
  openOnTop($('lexicon'));
}

function openOnTop(dlg) {
  if (dlg.open) dlg.close();
  dlg.showModal();
}

function showEnd() {
  const g = game(), rk = ranking(g), solo = g.players.length === 1, pts = g.setup.scoring === 'points';
  const ol = $('over-list');
  ol.innerHTML = '';
  const winners = rk.filter((r) => r.top);
  rk.forEach((r) => {
    const li = document.createElement('li');
    if (!solo && r.top) li.className = 'win';
    li.innerHTML = '<span class="dot"></span><span class="nm"></span><span class="det"></span><span class="val"></span>';
    li.querySelector('.dot').style.background = COLORS[r.k];
    li.querySelector('.nm').textContent = r.name;
    const det = [];
    if (pts) { det.push(t('nVirtues', r.count)); if (r.unions.length) det.push(t('nUnions', r.unions.length)); }
    else if (r.karitas) det.push(t('withKaritas'));
    li.querySelector('.det').textContent = det.join(' · ');
    li.querySelector('.val').textContent = r.value;
    ol.appendChild(li);
  });
  let title, words = '';
  if (solo) title = lastRank === 1 ? t('record') : lastRank ? t('place', lastRank) : t('overTitle');
  else if (winners.length > 1) {
    title = t('tie');
    words = t('tieWords', winners.map((w) => w.name).join(t('and')));
  } else {
    const w = winners[0];
    title = t('wins', w.name, w.k === 0 && !g.players[0].cpu && youNames.indexOf(g.players[0].name) >= 0);
    const kar = !pts && rk[1] && rk[1].value === w.value ? t('karitasDecided') : '';
    words = t('master', w.name, kar);
  }
  $('over-title').textContent = title;
  $('over-words').textContent = words;
  // Wibold: Jeder übe sich in den Tugenden, die er gewonnen hat – jeder Mensch bekommt eine.
  // Mit Gesprächsfragen wird daraus eine Runde für die Gruppe.
  const humans = g.players.filter((p) => !p.cpu);
  const $p = $('over-practice');
  $p.innerHTML = '';
  (humans.length ? humans : [g.players[0]]).forEach((h) => {
    const pool = h.owned.length ? h.owned : VIRTUES.map((v) => v.i);
    const pick = VIRTUES[pool[Math.floor(Math.random() * pool.length)]];
    const div = document.createElement('div');
    div.className = 'pq';
    const who = document.createElement('span');
    who.className = 'who';
    const quiz = g.setup.learn && h.quiz ? t('quizScore', h.quiz.right, h.quiz.asked) : '';
    who.textContent = (humans.length > 1 ? h.name : t('practice')) + quiz;
    const b = document.createElement('b');
    b.textContent = `${pick.la} – ${vMean(pick)}`;
    const qq = document.createElement('span');
    qq.className = 'qq';
    qq.textContent = g.setup.talk ? vQ(pick) : vNote(pick);
    div.append(who, document.createElement('br'), b, qq);
    $p.appendChild(div);
  });
  sound.over();
  $('over').returnValue = '';
  $('over').showModal();
}
$('over').addEventListener('close', () => { if ($('over').returnValue === 'again') restartSame(); });

// ---------- Bestenliste (nur Partien allein) ----------
const scoreKey = (s) => `${s.mode}|${s.mode === 'vokal' && s.read ? 'L' : ''}|${s.rounds}|${s.scoring}|${s.scoring === 'points' ? s.unions : ''}|${s.reroll ? 1 : 0}|${s.wreaths ? 1 : 0}`;
function scoreKeyLabel(s) {
  const extra = [s.mode === 'vokal' && s.read ? t('selfRead') : '', s.reroll ? t('reroll') : '', s.wreaths ? t('wreathsWord') : ''].filter(Boolean).join(', ');
  const sc = s.scoring === 'points' ? t('pointsOf', s.unions === 'cardoso' ? 'Cardoso' : t('all21')) : t('count');
  return `${MODE_NAME[s.mode]} · ${t('nThrows', s.rounds)} · ${sc}${extra ? ' · ' + extra : ''}`;
}
function recordSolo() {
  const g = game(), key = scoreKey(g.setup), val = valueOf(g, 0);
  const list = (state.scores[key] || []).slice();
  const entry = { score: val, date: Date.now() };
  list.push(entry);
  list.sort((a, b) => b.score - a.score || a.date - b.date);
  const kept = list.slice(0, TOP_N);
  lastRank = kept.indexOf(entry) + 1;
  state.scores[key] = kept;
  state.lastEntry = lastRank ? entry.date : null;
}
function showScores() {
  const s = game() && game().players.length === 1 ? game().setup : Object.assign({}, state.setup);
  const list = state.scores[scoreKey(s)] || [];
  $('scores-key').textContent = scoreKeyLabel(s);
  const ol = $('score-list');
  ol.innerHTML = '';
  const dateFmt = new Intl.DateTimeFormat(t('locale'), { day: '2-digit', month: '2-digit', year: 'numeric' });
  for (let i = 0; i < TOP_N; i++) {
    const e = list[i];
    const li = document.createElement('li');
    if (e && e.date === state.lastEntry) li.className = 'latest';
    li.innerHTML = '<span class="rank"></span><span class="pts"></span><span class="date"></span>';
    li.querySelector('.rank').textContent = i + 1;
    li.querySelector('.pts').textContent = e ? e.score : '–';
    li.querySelector('.date').textContent = e ? dateFmt.format(e.date) : '';
    ol.appendChild(li);
  }
  openOnTop($('scores'));
}

// ---------- Einstellungen ----------
const $menu = $('menu');
$('btn-menu').addEventListener('click', () => {
  $('sound-toggle').checked = state.settings.sound;
  $('german-toggle').checked = state.settings.german;
  $('fast-toggle').checked = state.settings.fast;
  $('blank-toggle').checked = state.settings.blanks;
  $('watch-toggle').checked = state.settings.watch;
  $('dice3d-toggle').checked = state.settings.dice3d;
  $('dice3d-toggle').parentNode.hidden = !d3;
  updater.refreshVersion();
  $('stats').textContent = t('gamesPlayed', state.games);
  markLang();
  $menu.returnValue = '';
  $menu.showModal();
});
$('sound-toggle').addEventListener('change', (e) => { state.settings.sound = e.target.checked; save(); });
$('german-toggle').addEventListener('change', (e) => { state.settings.german = e.target.checked; ringDirty = true; save(); updateUI(); });
$('fast-toggle').addEventListener('change', (e) => { state.settings.fast = e.target.checked; save(); });
$('blank-toggle').addEventListener('change', (e) => { state.settings.blanks = e.target.checked; save(); });
$('watch-toggle').addEventListener('change', (e) => { state.settings.watch = e.target.checked; save(); });
$('dice3d-toggle').addEventListener('change', (e) => { state.settings.dice3d = e.target.checked; save(); requestDraw(); });
$menu.addEventListener('close', () => {
  const v = $menu.returnValue;
  if (v === 'rules') $('rules').showModal();
  else if (v === 'lexicon') showLexicon();
  else if (v === 'scores') showScores();
});

document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());

// ---------- Offline & Updates ----------
const updater = createUpdater();

function createUpdater() {
  const $ver = $('app-version');
  const $btn = $('btn-update');
  const $msg = $('update-msg');
  const canSW = 'serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].indexOf(location.hostname) >= 0);
  const ready = canSW ? navigator.serviceWorker.register('sw.js', { updateViaCache: 'all' }).then(() => navigator.serviceWorker.ready) : null;

  async function ask(type) {
    if (!ready) return { status: 'unsupported' };
    const reg = await ready;
    return new Promise((resolve) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = (e) => resolve(e.data);
      reg.active.postMessage({ type }, [ch.port2]);
      setTimeout(() => resolve({ status: 'timeout' }), 30000);
    });
  }

  async function refreshVersion() {
    try {
      const v = await (await fetch('version.json')).json();
      $ver.textContent = t('version', v.version);
    } catch (e) { $ver.textContent = t('versionUnknown'); }
  }

  $btn.addEventListener('click', async (e) => {
    e.preventDefault();
    if ($btn.dataset.reload) return location.reload();
    $btn.disabled = true;
    $msg.textContent = t('searching');
    const r = await ask('update');
    $btn.disabled = false;
    if (r.status === 'updated') {
      $msg.textContent = t('installed', r.version);
      $btn.textContent = t('restart');
      $btn.dataset.reload = '1';
    } else if (r.status === 'current') $msg.textContent = t('current');
    else if (r.status === 'offline') $msg.textContent = t('offline');
    else if (r.status === 'unsupported') $msg.textContent = t('unsupported');
    else $msg.textContent = t('failed');
  });

  return { refreshVersion };
}

// ---------- Sprache ----------
const rulesDe = $('rules-prose').innerHTML;
const defaultNames = (l) => { const o = lang(); setLang(l); const n = [t('you'), t('playerN', 1)].concat(t('cpuNames')); setLang(o); return n; };
function markLang() {
  Array.prototype.forEach.call(document.querySelectorAll('#lang-seg button'), (b) => b.classList.toggle('on', b.dataset.lang === lang()));
  $('german-toggle').parentNode.hidden = lang() === 'la';
}
function applyLang(l) {
  const before = lang();
  setLang(l);
  document.documentElement.lang = lang();
  document.title = t('title');
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), (el) => { el.textContent = t(el.dataset.i18n); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), (el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  $('rules-prose').innerHTML = lang() === 'de' ? rulesDe : RULES_HTML[lang()];
  // vorgegebene Namen (Du, Spieler 1, Computer) in die neue Sprache übernehmen
  if (before !== lang()) {
    const from = defaultNames(before), to = defaultNames(lang());
    const swap = (p) => { const k = from.indexOf(p.name); if (k >= 0) p.name = to[k]; };
    if (state.game) state.game.players.forEach(swap);
    if (state.setup && state.setup.players) state.setup.players.forEach(swap);
  }
  markLang();
  ringDirty = true;
}
Array.prototype.forEach.call(document.querySelectorAll('#lang-seg button'), (b) => b.addEventListener('click', () => {
  state.settings.lang = b.dataset.lang;
  applyLang(b.dataset.lang);
  // Offene Aufgaben mit derselben Auswahl in der neuen Sprache aufbauen.
  if (phase === 'quiz') startQuiz(state.shown.focus);
  if (phase === 'read' || phase === 'solution') {
    startReading();
    if (phase === 'solution') showSolution();
  }
  save();
  updater.refreshVersion();
  $('stats').textContent = t('gamesPlayed', state.games);
  updateUI();
}));

// ---------- Start ----------
function resume() {
  if (!state.game) { startGame(state.setup); return; }
  const g = game();
  const sh = state.shown;
  if (sh && g.result) {
    // JSON trennt die gemeinsamen Objekte von Anzeige und Partie.
    sh.result = g.result;
    sh.roll = g.roll;
    if (!sh.revealed) return onRolled();
    phase = state.phase || 'cpu';
    if (phase === 'watch' || phase === 'talk') return updateUI();
    if (phase === 'quiz') { startQuiz(sh.focus); return updateUI(); }
    if (phase === 'solution') { startReading(); return showSolution(); }
    if (phase === 'decide' && sh.part != null) {
      preview = rerollPreview(g, sh.part);
      return updateUI();
    }
    if (sh.talkPending && phase === 'cpu') {
      continueAfterGain(1);
      return updateUI();
    }
  }
  if (g.over) {
    if (g.counted) { phase = 'over'; updateUI(); } else { phase = 'cpu'; toOver(); }
    return;
  }
  if (g.result) {
    if (state.shown) { afterResult(); updateUI(); }
    else finishTurn();
    return;
  }
  startTurn(400);
}
applyLang(state.settings.lang || detectLang());
resume();
if (!state.seenRules) {
  state.seenRules = true;
  save();
  setTimeout(() => $('rules').showModal(), 300);
}
