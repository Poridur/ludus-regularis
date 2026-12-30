// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later

// Zeichnen: Rundbrett mit den 56 Tugenden (nach dem Brett bei Colvener 1615), Würfel, Tetraeder, Zeiger.
import { VIRTUES, KARITAS } from './virtues.js';

// Buchmalerei-Farben der Spieler: Zinnober, Lapis, Grünspan, Purpur, Ocker, Rosenholz
export const COLORS = ['#b8432c', '#2d5b9a', '#3d7d5e', '#7a4a8f', '#a87a22', '#8f3d5c'];
export const INK = '#3a2616';
export const RUBRIC = '#a8321f';
const STEP = (Math.PI * 2) / 56;
export const segAngle = (i) => -Math.PI / 2 + i * STEP;

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// Ringgeometrie aus Mittelpunkt und Außenradius.
export function ringGeometry(cx, cy, R) {
  const frame = R * 0.03;
  const outer = R - frame;
  const rim = outer - R * 0.085;  // Band mit den Punkten
  const r1 = R * 0.6;             // Innenkante der Namen
  return { cx, cy, R, frame, outer, rim, r1, center: r1 - frame * 0.9 };
}

function segPath(c, G, i, rOut, rIn, grow = 0) {
  const a = segAngle(i);
  c.beginPath();
  c.arc(G.cx, G.cy, rOut, a - STEP / 2 - grow, a + STEP / 2 + grow);
  c.arc(G.cx, G.cy, rIn, a + STEP / 2 + grow, a - STEP / 2 - grow, true);
  c.closePath();
}

// Text entlang des Radius, immer lesbar (links gedreht).
function radialText(c, G, i, text, r, size, color, font) {
  const a = segAngle(i);
  const right = Math.cos(a) >= -1e-6;
  c.save();
  c.translate(G.cx, G.cy);
  c.rotate(right ? a : a + Math.PI);
  c.font = `${size}px ${font}`;
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, right ? r : -r, 0);
  c.restore();
}

function tangentText(c, G, i, text, r, size, color) {
  const a = segAngle(i);
  const lower = Math.sin(a) > 0.05;
  c.save();
  c.translate(G.cx + Math.cos(a) * r, G.cy + Math.sin(a) * r);
  c.rotate(lower ? a - Math.PI / 2 : a + Math.PI / 2);
  c.font = `600 ${size}px Avenir Next, Avenir, system-ui, sans-serif`;
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 0, 0);
  c.restore();
}

// Das ganze Brett (ändert sich nur, wenn eine Tugend vergeben wird).
export function drawRing(c, G, owner, nameOf) {
  // nameOf: Bedeutung in der Landessprache statt des lateinischen Namens (oder null)
  const { cx, cy, R, frame, outer, rim, r1 } = G;
  // Schatten und Goldrahmen
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.5)';
  c.shadowBlur = R * 0.08;
  c.shadowOffsetY = R * 0.03;
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill();
  c.restore();
  const gold = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  gold.addColorStop(0, '#f6dd98'); gold.addColorStop(0.45, '#c8963f'); gold.addColorStop(0.7, '#f0d38a'); gold.addColorStop(1, '#8f6526');
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fillStyle = gold; c.fill();

  // Pergament
  const parch = c.createRadialGradient(cx, cy, r1, cx, cy, outer);
  parch.addColorStop(0, '#e9d6a8'); parch.addColorStop(1, '#f4e6c2');
  c.beginPath(); c.arc(cx, cy, outer, 0, Math.PI * 2); c.fillStyle = parch; c.fill();

  const midR = (rim + r1) / 2, band = rim - r1;
  const arcW = midR * STEP;
  const font = nameOf ? 'Avenir Next, Avenir, system-ui, sans-serif' : 'Baskerville, Georgia, serif';
  const base = Math.min(arcW * 0.6, band * 0.2);
  for (let i = 0; i < 56; i++) {
    const v = VIRTUES[i], o = owner[i];
    if (o >= 0) {
      segPath(c, G, i, outer, r1);
      c.fillStyle = COLORS[o]; c.globalAlpha = 0.86; c.fill(); c.globalAlpha = 1;
    } else if (i % 2) {
      segPath(c, G, i, outer, r1);
      c.fillStyle = 'rgba(120,80,30,0.07)'; c.fill();
    }
    // Name: bei Bedarf kleiner, damit er ins Band passt
    // gemessen in der tatsächlichen Schrift (kursiv ist breiter), mit Luft zu beiden Rändern
    const name = nameOf ? nameOf(i) : v.la;
    const face = (o >= 0 || i === KARITAS ? 'italic ' : '') + font;
    c.font = `${base}px ${face}`;
    const w = c.measureText(name).width;
    const size = Math.min(base, (base * band * 0.82) / w);
    const color = o >= 0 ? '#fff8ea' : i === KARITAS ? RUBRIC : INK;
    radialText(c, G, i, name, midR, size, color, face);
    tangentText(c, G, i, String(v.pts), (outer + rim) / 2, Math.min((outer - rim) * 0.5, arcW * 0.5), o >= 0 ? '#fff8ea' : RUBRIC);
  }
  // Trennlinien
  c.strokeStyle = 'rgba(70,40,15,0.28)';
  c.lineWidth = Math.max(0.6, R * 0.0025);
  c.beginPath();
  for (let i = 0; i < 56; i++) {
    const a = segAngle(i) - STEP / 2;
    c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    c.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
  }
  c.stroke();
  c.beginPath(); c.arc(cx, cy, rim, 0, Math.PI * 2); c.stroke();

  // Innenfeld: dunkles Holz mit Goldring
  c.beginPath(); c.arc(cx, cy, r1, 0, Math.PI * 2); c.fillStyle = gold; c.fill();
  const wood = c.createRadialGradient(cx, cy - G.center * 0.3, G.center * 0.1, cx, cy, G.center);
  wood.addColorStop(0, '#4b2f1c'); wood.addColorStop(1, '#1d110a');
  c.beginPath(); c.arc(cx, cy, G.center, 0, Math.PI * 2); c.fillStyle = wood; c.fill();
  c.strokeStyle = 'rgba(227,189,103,0.35)';
  c.lineWidth = Math.max(1, R * 0.004);
  c.beginPath(); c.arc(cx, cy, G.center * 0.93, 0, Math.PI * 2); c.stroke();
}

// Hervorhebung eines Felds: kräftig (aktuell) oder gestrichelt (Bundpartner).
export function drawSegHighlight(c, G, i, { color = '#ffe7a3', dashed = false, alpha = 1, width = 3 } = {}) {
  segPath(c, G, i, G.outer, G.r1, 0.002);
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = color;
  c.lineWidth = width;
  if (dashed) c.setLineDash([width * 1.6, width * 1.4]);
  else { c.shadowColor = color; c.shadowBlur = width * 4; }
  c.stroke();
  c.restore();
}

export function segFlash(c, G, i, color, alpha) {
  segPath(c, G, i, G.outer, G.r1);
  c.globalAlpha = alpha; c.fillStyle = color; c.fill(); c.globalAlpha = 1;
}

// Welches Feld liegt unter dem Punkt? -1 = keines
export function hitSegment(G, x, y) {
  const dx = x - G.cx, dy = y - G.cy, d = Math.hypot(dx, dy);
  if (d < G.r1 || d > G.outer) return -1;
  let a = Math.atan2(dy, dx) + Math.PI / 2 + STEP / 2;
  a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return Math.floor(a / STEP) % 56;
}

// Lage der Augen bzw. Buchstaben auf einer Würfelseite (Bruchteile der Kantenlänge)
const SPOTS = {
  1: [[0.5, 0.5]],
  2: [[0.28, 0.28], [0.72, 0.72]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.3, 0.24], [0.7, 0.24], [0.3, 0.5], [0.7, 0.5], [0.3, 0.76], [0.7, 0.76]],
};

// Würfel aus Bein. face: Augenzahl; letters: Vokale statt Augen; blank: leer.
export function drawCube(c, x, y, s, { pips = 0, letters = null, rot = 0, alpha = 1, glow = 0, badge = false } = {}) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(rot);
  if (glow) {
    c.shadowColor = `rgba(255,220,130,${glow})`;
    c.shadowBlur = s * 0.35;
  } else {
    c.shadowColor = 'rgba(0,0,0,0.5)';
    c.shadowBlur = s * 0.16;
    c.shadowOffsetY = s * 0.06;
  }
  const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
  g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#dccdab');
  rr(c, -s / 2, -s / 2, s, s, s * 0.18);
  c.fillStyle = g;
  c.fill();
  c.shadowColor = 'transparent';
  c.lineWidth = Math.max(1, s * 0.025);
  c.strokeStyle = glow ? `rgba(227,189,103,${0.5 + glow * 0.5})` : 'rgba(110,80,40,0.35)';
  c.stroke();
  if (letters) {
    const spots = SPOTS[letters.length];
    const fs = s * (letters.length > 4 ? 0.24 : letters.length > 1 ? 0.28 : 0.42);
    c.font = `italic 600 ${fs}px Baskerville, Georgia, serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = INK;
    // V wie auf Wibolds Würfeln (A E I O V)
    letters.forEach((ch, k) => c.fillText(ch === 'u' ? 'v' : ch, (spots[k][0] - 0.5) * s, (spots[k][1] - 0.5) * s - fs * 0.06));
  } else if (pips) {
    c.fillStyle = pips === 1 ? RUBRIC : INK;
    for (const [px, py] of SPOTS[pips]) {
      c.beginPath();
      c.arc((px - 0.5) * s, (py - 0.5) * s, s * (pips === 1 ? 0.11 : 0.085), 0, Math.PI * 2);
      c.fill();
    }
  }
  if (badge) {
    // kleiner Kreis: Seite stammt aus dem zweiten Karitas-Wurf
    c.beginPath(); c.arc(s * 0.42, -s * 0.42, s * 0.13, 0, Math.PI * 2);
    c.fillStyle = RUBRIC; c.fill();
    c.fillStyle = '#fff'; c.font = `700 ${s * 0.15}px Avenir Next, system-ui, sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('2', s * 0.42, -s * 0.42);
  }
  c.restore();
}

// Tetraeder mit den vier Konsonanten der unten liegenden Seite.
export function drawTetra(c, x, y, s, letters, { rot = 0, alpha = 1, glow = 0 } = {}) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(rot);
  const h = s * 0.95;
  c.beginPath();
  c.moveTo(0, -h * 0.62);
  c.lineTo(s * 0.58, h * 0.4);
  c.lineTo(-s * 0.58, h * 0.4);
  c.closePath();
  c.lineJoin = 'round';
  if (glow) { c.shadowColor = `rgba(255,220,130,${glow})`; c.shadowBlur = s * 0.35; }
  else { c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = s * 0.16; c.shadowOffsetY = s * 0.06; }
  const g = c.createLinearGradient(0, -h * 0.6, 0, h * 0.4);
  g.addColorStop(0, '#f3e3bd'); g.addColorStop(1, '#c9ad76');
  c.fillStyle = g;
  c.fill();
  c.shadowColor = 'transparent';
  c.lineWidth = Math.max(1, s * 0.03);
  c.strokeStyle = glow ? `rgba(227,189,103,${0.5 + glow * 0.5})` : 'rgba(110,80,40,0.45)';
  c.stroke();
  if (letters) {
    const fs = s * 0.2;
    c.font = `italic 600 ${fs}px Baskerville, Georgia, serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = INK;
    const pos = [[0, -h * 0.26], [-s * 0.27, h * 0.22], [s * 0.27, h * 0.22], [0, h * 0.04]];
    letters.forEach((ch, k) => c.fillText(ch, pos[k][0], pos[k][1]));
  }
  c.restore();
}

// Zeiger des Rundbretts
export function drawNeedle(c, G, angle) {
  const L = G.r1 * 0.97, w = G.R * 0.022;
  c.save();
  c.translate(G.cx, G.cy);
  c.rotate(angle);
  c.shadowColor = 'rgba(0,0,0,0.5)';
  c.shadowBlur = w * 2;
  c.shadowOffsetY = w * 0.6;
  const g = c.createLinearGradient(0, -w, 0, w);
  g.addColorStop(0, '#f6dd98'); g.addColorStop(1, '#9c7127');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(L, 0);
  c.lineTo(L * 0.82, -w * 1.3);
  c.lineTo(0, -w * 0.55);
  c.lineTo(-L * 0.18, -w * 1.1);
  c.lineTo(-L * 0.24, 0);
  c.lineTo(-L * 0.18, w * 1.1);
  c.lineTo(0, w * 0.55);
  c.lineTo(L * 0.82, w * 1.3);
  c.closePath();
  c.fill();
  c.shadowColor = 'transparent';
  c.beginPath(); c.arc(0, 0, w * 1.8, 0, Math.PI * 2); c.fillStyle = '#d9a94c'; c.fill();
  c.beginPath(); c.arc(0, 0, w * 0.8, 0, Math.PI * 2); c.fillStyle = '#5a3a14'; c.fill();
  c.restore();
}
