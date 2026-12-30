// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later
// 3D-Würfel mit CSS: drei Würfel und die Konsonanten-Pyramide als echte Körper.
// Die Bewegung kommt aus einer kleinen Physik (src/dicephys.js): Der Wurf wird vorab gerechnet,
// danach werden die Seiten so umbeschriftet, dass die gewürfelte Seite oben liegt. Die Pyramide
// liegt auf einer Seite; deren Konsonanten zeigt ein Pergament-Schild neben ihr.

import {
  planThrow, poseAt, m3mul, m3vec, m3T, rotAxis, CUBE_ROTS, TETRA_ROTS, CUBE_NORMALS, TETRA_NORMALS, TV, SHAPES, TETRA_EDGE,
} from './dicephys.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));

const css = (R, x, y, z) => `matrix3d(${R[0][0]},${R[1][0]},${R[2][0]},0,${R[0][1]},${R[1][1]},${R[2][1]},0,${R[0][2]},${R[1][2]},${R[2][2]},0,${x},${y},${z},1)`;
// Fläche: Element (Ursprung oben links) auf die Ebene (Ursprung o, Achsen ex, ey, Normale n) legen
const faceCss = (o, ex, ey, n) => `matrix3d(${ex[0]},${ex[1]},${ex[2]},0,${ey[0]},${ey[1]},${ey[2]},0,${n[0]},${n[1]},${n[2]},0,${o[0]},${o[1]},${o[2]},1)`;

// Würfelseiten: Wert → Normale und Leserichtung (gegenüberliegende Seiten ergeben 7)
const CUBE = {
  1: { ex: [1, 0, 0] }, 6: { ex: [-1, 0, 0] }, 2: { ex: [0, 0, -1] }, 5: { ex: [0, 0, 1] }, 3: { ex: [1, 0, 0] }, 4: { ex: [1, 0, 0] },
};
for (const k in CUBE) { CUBE[k].n = CUBE_NORMALS[k]; CUBE[k].ey = cross(CUBE[k].n, CUBE[k].ex); }

// Pyramidenseiten (Kantenlänge 1): Seite k liegt der Ecke k gegenüber
const TETRA_FACES = [0, 1, 2, 3].map((k) => {
  let [A, B, C] = [0, 1, 2, 3].filter((i) => i !== k).map((i) => TV[i]);
  const n = TETRA_NORMALS[k];
  let ex = norm(sub(C, B));
  const ey = norm(sub(mul(add(B, C), 0.5), A));
  if (dot(cross(ex, ey), n) < 0) { [B, C] = [C, B]; ex = norm(sub(C, B)); }
  return { A, B, C, n, ex, ey: cross(n, ex) };
});

const SPOTS = {
  1: [[0.5, 0.5]],
  2: [[0.28, 0.28], [0.72, 0.72]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.3, 0.24], [0.7, 0.24], [0.3, 0.5], [0.7, 0.5], [0.3, 0.76], [0.7, 0.76]],
};
const LIGHT = norm([-0.35, -0.5, 0.8]);
const CUBE_K = 0.96; // Größe gegenüber dem flachen Bild (Perspektive lässt die Körper größer wirken)
const ease = (t) => 1 - Math.pow(1 - t, 3);
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const TETRA_SHIFT = 0.25; // Pyramide vor dem ersten Wurf etwas weiter rechts, damit sie den dritten Würfel nicht berührt

export function supports3d() {
  return !!(window.CSS && CSS.supports && CSS.supports('transform-style', 'preserve-3d') && CSS.supports('transform', 'matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)'));
}

// Drehung aus der Symmetrie des Körpers, die die gewürfelte Seite dorthin bringt, wo im Endbild
// „oben“ (Würfel) bzw. „unten“ (Pyramide) ist; die Form bleibt dabei dieselbe
export function relabel(kind, R, value) {
  if (value === null || value === undefined) return I3;
  const RT = m3T(R);
  if (kind === 'cube') {
    const up = m3vec(RT, [0, 0, 1]);
    let nu = CUBE_NORMALS[1];
    for (const k in CUBE_NORMALS) if (dot(CUBE_NORMALS[k], up) > dot(nu, up)) nu = CUBE_NORMALS[k];
    let best = null, by = -Infinity;
    for (const S of CUBE_ROTS) {
      if (dot(m3vec(S, CUBE[value].n), nu) < 0.99) continue;
      const y = m3vec(R, m3vec(S, CUBE[value].ey))[1]; // Buchstaben möglichst aufrecht
      if (y > by) { by = y; best = S; }
    }
    return best || I3;
  }
  const down = m3vec(RT, [0, 0, -1]);
  let j = 0;
  TETRA_NORMALS.forEach((n, i) => { if (dot(n, down) > dot(TETRA_NORMALS[j], down)) j = i; });
  const r = TETRA_ROTS.find((x) => x.perm[value] === j);
  return r ? r.M : I3;
}

// Overlay über dem Brett
export function createDice3d(stage, { dieFace, tetraLetters }) {
  const root = document.createElement('div');
  root.className = 'dice3d';
  root.setAttribute('aria-hidden', 'true');
  stage.appendChild(root);
  const bodies = [];
  let built = '';
  let geo = null; // { cx, cy, s }

  function build(mode, s) {
    const key = `${mode}|${Math.round(s)}`;
    if (key === built) return;
    const sameMode = built.split('|')[0] === mode;
    built = key;
    root.innerHTML = '';
    const keep = sameMode ? bodies.splice(0) : (bodies.length = 0, []);
    const n = mode === 'vokal' ? 4 : 3;
    for (let part = 0; part < n; part++) {
      const kind = part < 3 ? 'cube' : 'tetra';
      const shadow = document.createElement('div');
      shadow.className = 'd3-shadow';
      const body = document.createElement('div');
      body.className = 'd3-body';
      const faces = [];
      let plate = null;
      if (kind === 'cube') {
        // Kern: drei Flächen durch die Mitte füllen die Lücken an den gerundeten Ecken
        for (const [ex, ey, nn] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) {
          const el = document.createElement('div');
          el.className = 'd3-core';
          const k = s * 0.88;
          el.style.width = el.style.height = `${k}px`;
          el.style.transform = faceCss(sub(mul(ex, -k / 2), mul(ey, k / 2)), ex, ey, nn);
          body.appendChild(el);
        }
        for (let v = 1; v <= 6; v++) {
          const f = CUBE[v], el = document.createElement('div');
          el.className = 'd3-face d3-cube';
          el.style.width = el.style.height = `${s}px`;
          el.style.transform = faceCss(sub(add(mul(f.n, s / 2), mul(f.ex, -s / 2)), mul(f.ey, s / 2)), f.ex, f.ey, f.n);
          if (mode === 'vokal') {
            const letters = dieFace(part, v);
            const fs = s * (letters.length > 4 ? 0.24 : letters.length > 1 ? 0.28 : 0.42);
            letters.forEach((ch, k) => {
              const sp = document.createElement('span');
              sp.className = 'd3-letter';
              sp.textContent = ch === 'u' ? 'v' : ch;
              sp.style.left = `${SPOTS[letters.length][k][0] * 100}%`;
              sp.style.top = `${SPOTS[letters.length][k][1] * 100}%`;
              sp.style.fontSize = `${fs}px`;
              el.appendChild(sp);
            });
          } else {
            for (const [px, py] of SPOTS[v]) {
              const d = document.createElement('i');
              d.className = 'd3-pip' + (v === 1 ? ' one' : '');
              const r = s * (v === 1 ? 0.22 : 0.17);
              d.style.width = d.style.height = `${r}px`;
              d.style.left = `${px * s - r / 2}px`;
              d.style.top = `${py * s - r / 2}px`;
              el.appendChild(d);
            }
          }
          body.appendChild(el);
          faces.push({ el, n: f.n });
        }
      } else {
        const a = s * TETRA_EDGE, h = (a * Math.sqrt(3)) / 2;
        TETRA_FACES.forEach((f, k) => {
          const el = document.createElement('div');
          el.className = 'd3-face d3-tetra';
          el.style.width = `${a}px`;
          el.style.height = `${h}px`;
          el.style.transform = faceCss(sub(mul(f.A, a), mul(f.ex, a / 2)), f.ex, f.ey, f.n);
          const pos = [[0.5, 0.36], [0.27, 0.8], [0.73, 0.8], [0.5, 0.62]];
          tetraLetters(k).forEach((ch, j) => {
            const sp = document.createElement('span');
            sp.className = 'd3-letter';
            sp.textContent = ch;
            sp.style.left = `${pos[j][0] * 100}%`;
            sp.style.top = `${pos[j][1] * 100}%`;
            sp.style.fontSize = `${a * 0.19}px`;
            el.appendChild(sp);
          });
          body.appendChild(el);
          faces.push({ el, n: f.n });
        });
        // Schild mit den Konsonanten der Seite, auf der die Pyramide liegt
        plate = document.createElement('div');
        plate.className = 'd3-plate';
        plate.style.fontSize = `${s * 0.3}px`;
      }
      root.appendChild(shadow);
      root.appendChild(body);
      if (plate) root.appendChild(plate);
      const old = keep.find((b) => b.part === part);
      bodies.push({ part, kind, body, shadow, faces, plate, plateKey: '', anim: old ? old.anim : null, rest: old ? old.rest : null });
    }
  }

  // Grundlage am Platz: flach, kaum verdreht
  function defaultRest(b, r, s, G) {
    let R = rotAxis([0, 0, 1], (Math.random() - 0.5) * 0.2);
    if (b.kind === 'tetra') {
      // auf Seite 3 liegend (Ecke 3 oben); eine Ecke der Standfläche zeigt im Bild nach oben
      R = rotAxis([1, 0, 0], Math.PI);
      const v0 = m3vec(R, TV[0]);
      R = m3mul(rotAxis([0, 0, 1], -Math.PI / 2 - Math.atan2(v0[1], v0[0])), R);
    }
    return { u: (r.x - G.cx) / s + (b.kind === 'tetra' ? TETRA_SHIFT : 0), v: (r.y - G.cy) / s, z: SHAPES[b.kind].restZ, R };
  }

  // Einen Wurf beginnen; liefert { dur (ms), hits (Aufpralle für den Ton) }
  function roll(mode, parts, rects, G, { quick = false, quickDur = 260, speed = 1 } = {}) {
    if (!rects.length) return null;
    const now = performance.now();
    const s = rects[0].s * CUBE_K;
    build(mode, s);
    for (const b of bodies) if (!b.rest && rects[b.part]) b.rest = defaultRest(b, rects[b.part], s, G);
    if (quick) {
      // Leerwurf-Serie: kurz hochspringen und neu liegen bleiben
      const dur = quickDur;
      for (const b of bodies) {
        if (parts.indexOf(b.part) < 0) continue;
        b.anim = { hop: true, start: now, dur, axis: norm([Math.random() - 0.5, Math.random() - 0.5, 0]) };
        if (b.kind === 'cube') b.rest = { ...b.rest, R: rotAxis([0, 0, 1], (Math.random() - 0.5) * 0.25), S: null };
      }
      return { dur, hits: [] };
    }
    const items = bodies.filter((b) => rects[b.part]).map((b) => (parts.indexOf(b.part) < 0
      ? { part: b.part, kind: b.kind, static: { x: [b.rest.u, b.rest.v, b.rest.z], R: m3mul(b.rest.R, b.rest.S || I3) } }
      : { part: b.part, kind: b.kind }));
    // Schale: innerer Kreis des Bretts; unten begrenzt durch die Tafel mit dem Tugendnamen
    const env = { R: (G.center * 0.95) / s, yP: (G.center * 0.2) / s }; // etwas innen: die Perspektive rückt hohe Körper nach außen
    const startDist = Math.hypot(stage.clientWidth, stage.clientHeight) / 2 / s + 1.5;
    const side = Math.random() < 0.5 ? -1 : 1;
    const plan = planThrow(items, env, { side, startDist }) || planThrow(items, env, { side, startDist, tries: 24 });
    if (!plan) return roll(mode, parts, rects, G, { quick: true, quickDur: 400 });
    const dur = (plan.T * 1000) / speed;
    for (const tr of plan.tracks) {
      const b = bodies.find((x) => x.part === tr.part);
      const end = poseAt(tr, tr.T);
      b.anim = { track: tr, start: now, dur };
      b.rest = { u: end.x[0], v: end.x[1], z: end.x[2], R: end.R };
    }
    return { dur, hits: plan.hits.map((h) => ({ ...h, t: h.t / speed })) };
  }

  // Jedes Bild: Lage aller Körper setzen. values[part] = Augen 1–6 bzw. Pyramidenseite 0–3 oder null
  function update(now, mode, rects, values, glow, G) {
    if (mode === 'rad' || !rects.length) { root.hidden = true; return false; }
    root.hidden = false;
    const s = rects[0].s * CUBE_K;
    build(mode, s);
    geo = { cx: G.cx, cy: G.cy, s };
    let moving = false;
    root.classList.toggle('pick', !!glow);
    for (const b of bodies) {
      const r = rects[b.part];
      if (!r) continue;
      if (!b.rest) b.rest = defaultRest(b, r, s, G);
      const value = values[b.part];
      if (b.rest.value !== value || !b.rest.S) { b.rest.S = relabel(b.kind, b.rest.R, value); b.rest.value = value; }
      let x = b.rest.u, y = b.rest.v, z = b.rest.z, R = m3mul(b.rest.R, b.rest.S);
      if (b.anim) {
        const t = (now - b.anim.start) / b.anim.dur;
        if (t >= 1) b.anim = null;
        else if (b.anim.hop) {
          moving = true;
          R = m3mul(rotAxis(b.anim.axis, Math.PI * 2 * (1 - ease(t))), R);
          z += Math.sin(Math.PI * t) * 0.9;
        } else {
          moving = true;
          const p = poseAt(b.anim.track, t * b.anim.track.T);
          [x, y, z] = p.x;
          R = m3mul(p.R, b.rest.S);
        }
      }
      const px = G.cx + x * s, py = G.cy + y * s, pz = (z - 0.5) * s;
      b.body.style.transform = css(R, px, py, pz);
      // Licht: je nach Lage der Fläche heller oder dunkler
      for (const f of b.faces) {
        const nn = m3vec(R, f.n);
        const lit = 0.62 + 0.38 * Math.max(0, dot(nn, LIGHT)) + 0.08 * Math.max(0, nn[2]);
        f.el.style.setProperty('--shade', Math.max(0, 1 - lit).toFixed(3));
      }
      // Schatten auf dem Brett: mit der Höhe weiter weg, größer und blasser
      const lift = Math.max(0, z - SHAPES[b.kind].restZ);
      const size = s * (b.kind === 'cube' ? 1.15 : 1.05) * (1 + lift * 0.25);
      const off = s * (0.1 + lift * 0.45);
      b.shadow.style.width = b.shadow.style.height = `${size}px`;
      b.shadow.style.transform = `translate3d(${px - size / 2 + off * 0.7}px, ${py - size / 2 + off}px, ${-0.5 * s}px)`;
      b.shadow.style.opacity = String(Math.max(0.12, 0.6 - lift * 0.25));
      if (b.plate) {
        const show = !b.anim && value !== null && value !== undefined;
        const key = show ? tetraLetters(value).join(' ') : '';
        if (key !== b.plateKey) { b.plate.textContent = key; b.plateKey = key; }
        b.plate.classList.toggle('on', show);
        // freien Platz neben der Pyramide suchen: oben, unten, links, rechts – nicht auf einem Würfel
        if (show && (!b.plateAt || b.plateAt.u !== b.rest.u || b.plateAt.v !== b.rest.v)) {
          const R0 = (G.center * 0.95) / s, yP = (G.center * 0.2) / s;
          const others = bodies.filter((o) => o !== b && o.rest);
          const cand = [[0, -1], [0, 1], [-1.5, 0], [1.5, 0], [-1.2, -0.9], [1.2, -0.9], [-1.2, 0.9], [1.2, 0.9]].map(([du, dv]) => [b.rest.u + du, b.rest.v + dv]);
          const free = (c) => others.every((o) => Math.abs(o.rest.u - c[0]) > 1.35 || Math.abs(o.rest.v - c[1]) > 0.9); // Schild ist breit und flach
          const inside = (c) => Math.hypot(c[0], c[1]) < R0 - 0.45 && c[1] < yP - 0.2;
          const gap = (c) => Math.min(9, ...others.map((o) => Math.max(Math.abs(o.rest.u - c[0]) / 1.35, Math.abs(o.rest.v - c[1]) / 0.9)));
          const ins = cand.filter(inside);
          const at = ins.find(free) || ins.sort((a, c) => gap(c) - gap(a))[0] || cand[0];
          b.plateAt = { u: b.rest.u, v: b.rest.v, du: at[0] - b.rest.u, dv: at[1] - b.rest.v };
        }
        const pa = b.plateAt || { du: 0, dv: -1 };
        b.plate.style.transform = `translate3d(${px + pa.du * s}px, ${py + pa.dv * s}px, ${-0.5 * s + 1}px) translate(-50%, -50%)`;
      }
    }
    return moving;
  }

  // Lage eines Teils in Pixeln (für das Antippen)
  function pos(part) {
    const b = bodies.find((x) => x.part === part);
    if (!b || !b.rest || !geo) return null;
    return { x: geo.cx + b.rest.u * geo.s, y: geo.cy + b.rest.v * geo.s };
  }

  return { root, roll, update, pos, hide: () => { root.hidden = true; } };
}
