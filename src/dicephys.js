// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later
// Kleine Starrkörper-Physik für die Würfel: Würfel und Pyramide fallen, prallen und rollen aus.
// Vorgehen wie bei gängigen Würfel-Programmen: Der Wurf wird vorab durchgerechnet, danach werden
// die Seiten so umbeschriftet, dass die gewürfelte Seite oben (bei der Pyramide: unten) liegt.
// Einheiten: Kantenlänge des Würfels = 1, Sekunden; z zeigt vom Brett nach oben.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => mul(a, 1 / (len(a) || 1));

// 3×3-Matrizen als Zeilenlisten
export const m3mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const m3vec = (A, v) => A.map((r) => dot(r, v));
export const m3T = (A) => [0, 1, 2].map((i) => [A[0][i], A[1][i], A[2][i]]);
export const rotAxis = (ax, ang) => {
  const [x, y, z] = norm(ax), c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y],
    [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
    [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
};
// Quaternionen [w, x, y, z]
export const quatToM = ([w, x, y, z]) => [
  [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
  [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
  [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
export function mToQuat(m) {
  const tr = m[0][0] + m[1][1] + m[2][2];
  let q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [0.25 * s, (m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s]; }
  else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [(m[2][1] - m[1][2]) / s, 0.25 * s, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s]; }
  else if (m[1][1] > m[2][2]) { const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[0][2] - m[2][0]) / s, (m[0][1] + m[1][0]) / s, 0.25 * s, (m[1][2] + m[2][1]) / s]; }
  else { const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[1][0] - m[0][1]) / s, (m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, 0.25 * s]; }
  const l = Math.hypot(...q);
  return q.map((v) => v / l);
}
export function nlerpQ(a, b, t) {
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = d < 0 ? -1 : 1;
  const q = a.map((v, i) => v * (1 - t) + s * b[i] * t);
  const l = Math.hypot(...q);
  return q.map((v) => v / l);
}

// ---------- Körperformen ----------
export const CUBE_NORMALS = { 1: [0, 0, 1], 6: [0, 0, -1], 2: [1, 0, 0], 5: [-1, 0, 0], 3: [0, 1, 0], 4: [0, -1, 0] };
export const TETRA_EDGE = 1.35; // Kantenlänge der Pyramide gegenüber dem Würfel (wie im flachen Bild)

// Regelmäßiges Tetraeder mit Kantenlänge 1, Schwerpunkt im Ursprung; Seite k liegt der Ecke k gegenüber
export const TV = (() => {
  const h = Math.sqrt(2 / 3), r = 1 / Math.sqrt(3);
  const base = [0, 1, 2].map((k) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3; return [r * Math.cos(a), r * Math.sin(a), 0]; });
  const all = base.concat([[0, 0, -h]]);
  const c = mul(all.reduce(add, [0, 0, 0]), 0.25);
  return all.map((v) => sub(v, c));
})();
export const TETRA_NORMALS = [0, 1, 2, 3].map((k) => norm(mul(TV[k], -1)));

// Die 24 Drehungen des Würfels (vorzeichenbehaftete Permutationsmatrizen mit Determinante 1)
export const CUBE_ROTS = (() => {
  const out = [];
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const p of perms) for (let sg = 0; sg < 8; sg++) {
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    p.forEach((c, r) => { M[r][c] = sg & (1 << r) ? -1 : 1; });
    const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    if (det > 0) out.push(M);
  }
  return out;
})();
// Die 12 Drehungen des Tetraeders: gerade Permutationen der Ecken; perm[k] = Bild der Ecke (und Seite) k
export const TETRA_ROTS = (() => {
  const inv3 = (m) => {
    const [[a, b, c], [d, e, f], [g, h, i]] = m;
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
    return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
  };
  const cols = (vs) => [0, 1, 2].map((r) => vs.map((v) => v[r]));
  const V = inv3(cols([TV[0], TV[1], TV[2]]));
  const out = [];
  const permute = (arr) => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => permute(arr.filter((_, j) => j !== i)).map((r) => [x].concat(r)));
  for (const p of permute([0, 1, 2, 3])) {
    let inv = 0;
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (p[i] > p[j]) inv++;
    if (inv % 2) continue;
    out.push({ M: m3mul(cols([TV[p[0]], TV[p[1]], TV[p[2]]]), V), perm: p });
  }
  return out;
})();

function shape(kind) {
  if (kind === 'cube') {
    const h = 0.5, rr = 0.07, core = h - rr;
    const verts = [], samples = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { verts.push([x * core, y * core, z * core]); samples.push([x * h, y * h, z * h]); }
    // Kantenpunkte für Stöße Kante gegen Kante
    for (let ax = 0; ax < 3; ax++) for (const a of [-1, 1]) for (const b of [-1, 1]) for (const t of [-0.5, 0, 0.5]) {
      const p = [0, 0, 0]; p[ax] = t * h * 2 * 0.95; p[(ax + 1) % 3] = a * h; p[(ax + 2) % 3] = b * h;
      samples.push(p);
    }
    const planes = Object.values(CUBE_NORMALS).map((n) => ({ n, d: h }));
    return { kind, mass: 1, inertia: 1 / 6, verts, rr, samples, planes, radius: h * Math.sqrt(3), restZ: h };
  }
  const a = TETRA_EDGE, rr = 0.03;
  const vs = TV.map((v) => mul(v, a));
  const verts = vs.map((v) => mul(v, 1 - rr / len(v)));
  const samples = vs.slice();
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (const t of [0.25, 0.5, 0.75]) samples.push(add(mul(vs[i], 1 - t), mul(vs[j], t)));
  const inr = a / (2 * Math.sqrt(6));
  const planes = TETRA_NORMALS.map((n) => ({ n, d: inr }));
  const mass = (a * a * a) / (6 * Math.SQRT2);
  return { kind, mass, inertia: (a * a) / 20, verts, rr, samples, planes, radius: len(vs[0]), restZ: inr };
}
export const SHAPES = { cube: shape('cube'), tetra: shape('tetra') };

// ---------- Simulation ----------
// Schwerkraft in Würfelkanten je s² (echt wären etwa 600; etwas langsamer, damit man den Wurf verfolgen kann)
export const P = { G: 150, MU_FLOOR: 0.5, MU_DICE: 0.3, E_FLOOR: 0.42, E_DICE: 0.45, E_WALL: 0.35, LD: 0.3, AD: 1.0, THROW: 2.5 };
const DT = 1 / 240, REC = 4; // Rechenschritt, jedes 4. Bild wird aufgezeichnet (60 Bilder/s)
const ITER = 10, SLOP = 0.004, BETA = 0.35;

function makeBody(spec) {
  const sh = SHAPES[spec.kind];
  const stat = !!spec.static;
  return {
    sh, id: spec.id, stat, sleep: stat, calm: 0,
    x: spec.x.slice(), v: stat ? [0, 0, 0] : spec.v.slice(), w: stat ? [0, 0, 0] : spec.w.slice(),
    q: spec.q.slice(), R: quatToM(spec.q),
    im: stat ? 0 : 1 / sh.mass, iI: stat ? 0 : 1 / (sh.mass * sh.inertia),
  };
}
const fixed = (b) => b.stat || b.sleep;
const invM = (b) => (fixed(b) ? 0 : b.im);
const invI = (b) => (fixed(b) ? 0 : b.iI);

const velAt = (b, r) => add(b.v, cross(b.w, r));
function applyImp(b, r, J) {
  if (fixed(b)) return;
  b.v = add(b.v, mul(J, b.im));
  b.w = add(b.w, mul(cross(r, J), b.iI));
}
// Kontakt mit zwei Hilfsmethoden: Relativgeschwindigkeit und Impuls anwenden
const Contact = {
  relV() { const va = velAt(this.A, this.rA); return this.B ? sub(va, velAt(this.B, this.rB)) : va; },
  push(J) { applyImp(this.A, this.rA, J); if (this.B) applyImp(this.B, this.rB, mul(J, -1)); },
};
const mk = (o) => Object.setPrototypeOf(o, Contact);

// Punkte eines Körpers, die in einen anderen eindringen (Normale zeigt von B nach A)
function pairContacts(A, B, out, margin = 0.1) {
  if (len(sub(A.x, B.x)) > A.sh.radius + B.sh.radius + margin) return;
  const found = [];
  const test = (P, Q, sign) => {
    const RT = m3T(Q.R);
    for (const s of P.sh.samples) {
      const pw = add(P.x, m3vec(P.R, s));
      const pl = m3vec(RT, sub(pw, Q.x));
      // kleinster Abstand zu den Seitenebenen: innen positiv (Eindringtiefe), außen negativ (Lücke)
      let best = Infinity, bn = null;
      for (const pf of Q.sh.planes) {
        const dist = pf.d - dot(pf.n, pl);
        if (dist < best) { best = dist; bn = pf.n; }
        if (best < -margin) break;
      }
      if (best > -margin) found.push({ p: pw, n: mul(m3vec(Q.R, bn), sign), depth: best });
    }
  };
  test(A, B, 1);
  test(B, A, -1);
  found.sort((a, b) => b.depth - a.depth);
  for (const c of found.slice(0, 8)) out.push(mk({ A, B, p: c.p, n: c.n, depth: c.depth, mu: P.MU_DICE, e: P.E_DICE }));
}
// Brett: Boden (z = 0). Mit env ist die Mitte eine Schale: Sobald ein Würfel hineingefallen ist,
// halten ihn der Rand (Kreis mit Radius env.R) und die Kante der Schrifttafel (y = env.yP) wie Wände.
function floorContacts(A, out, env) {
  if (env && !A.inside && A.x[2] < 2.5 && Math.hypot(A.x[0], A.x[1]) < env.R - 0.55 && A.x[1] < env.yP - 0.55) A.inside = true;
  const walls = env && A.inside;
  if (!walls && A.x[2] - A.sh.radius > 0.05) return;
  for (const vtx of A.sh.verts) {
    const pw = add(A.x, m3vec(A.R, vtx)), rr = A.sh.rr;
    const push = (depth, n) => {
      if (depth > -0.01) out.push(mk({ A, B: null, p: [pw[0] - n[0] * rr, pw[1] - n[1] * rr, pw[2] - n[2] * rr], n, depth, mu: P.MU_FLOOR, e: n[2] ? P.E_FLOOR : P.E_WALL }));
    };
    push(rr - pw[2], [0, 0, 1]);
    if (walls) {
      const r = Math.hypot(pw[0], pw[1]);
      if (r > 1e-9) push(r + rr - env.R, [-pw[0] / r, -pw[1] / r, 0]);
      push(pw[1] + rr - env.yP, [0, -1, 0]);
    }
  }
}


function tangents(n) {
  const t1 = norm(Math.abs(n[2]) < 0.9 ? cross(n, [0, 0, 1]) : cross(n, [1, 0, 0]));
  return [t1, cross(n, t1)];
}

function step(bodies, hits, env) {
  for (const b of bodies) if (!fixed(b)) b.v[2] -= P.G * DT;
  const cs = [];
  for (let i = 0; i < bodies.length; i++) {
    const A = bodies[i];
    if (!fixed(A)) floorContacts(A, cs, env);
    for (let j = i + 1; j < bodies.length; j++) {
      const B = bodies[j];
      if (fixed(A) && fixed(B)) continue;
      pairContacts(A, B, cs);
    }
  }
  // Vorbereitung
  for (const c of cs) {
    c.rA = sub(c.p, c.A.x);
    c.rB = c.B ? sub(c.p, c.B.x) : null;
    const k = (n) => {
      let s = invM(c.A) + invI(c.A) * dot(cross(c.rA, n), cross(c.rA, n));
      if (c.B) s += invM(c.B) + invI(c.B) * dot(cross(c.rB, n), cross(c.rB, n));
      return s > 0 ? 1 / s : 0;
    };
    c.mn = k(c.n);
    c.t = tangents(c.n);
    c.mt = c.t.map(k);
    const vn = dot(c.n, c.relV());
    if (vn < -3 && hits) hits.push({ A: c.A, B: c.B, v: -vn });
    c.bias = vn < -3 ? -c.e * vn : 0; // kleine Geschwindigkeiten (z. B. aus einem Schritt Schwerkraft) prallen nicht zurück
    if (c.depth < 0) c.bias = Math.max(c.bias, c.depth / DT); // noch nicht berührt: Annäherung bis zur Lücke erlaubt
    c.jn = 0; c.jt = [0, 0]; c.jp = 0;
  }
  // Stöße und Reibung (sequenzielle Impulse)
  for (let it = 0; it < ITER; it++) for (const c of cs) {
    const rv = c.relV();
    let dj = c.mn * (c.bias - dot(c.n, rv));
    const jn = Math.max(0, c.jn + dj);
    dj = jn - c.jn; c.jn = jn;
    c.push(mul(c.n, dj));
    for (let k = 0; k < 2; k++) {
      const rv2 = c.relV();
      let dt = -c.mt[k] * dot(c.t[k], rv2);
      const lim = c.mu * c.jn;
      const jt = Math.max(-lim, Math.min(lim, c.jt[k] + dt));
      dt = jt - c.jt[k]; c.jt[k] = jt;
      c.push(mul(c.t[k], dt));
    }
  }
  // Welche Körper sich berührt haben (für die spätere Verschiebung wichtig)
  for (const c of cs) if (c.B && c.jn > 0) { c.A.touch = true; c.B.touch = true; }
  // Bewegen
  for (const b of bodies) {
    if (fixed(b)) continue;
    const ground = b.x[2] < b.sh.radius + 0.02;
    const ld = Math.exp(-(ground ? P.LD : 0.05) * DT), ad = Math.exp(-(ground ? P.AD : 0.1) * DT);
    b.v = mul(b.v, ld); b.w = mul(b.w, ad);
    b.x = add(b.x, mul(b.v, DT));
    const [w0, w1, w2] = b.w, q = b.q, h = 0.5 * DT;
    b.q = [q[0] - h * (w0 * q[1] + w1 * q[2] + w2 * q[3]), q[1] + h * (w0 * q[0] + w1 * q[3] - w2 * q[2]),
      q[2] + h * (w1 * q[0] + w2 * q[1] - w0 * q[3]), q[3] + h * (w2 * q[0] + w0 * q[2] - w1 * q[1])];
    const l = Math.hypot(...b.q);
    b.q = b.q.map((v) => v / l);
    b.R = quatToM(b.q);
  }
  // Eindringen auflösen (nur Lage, ohne Schwung zu erzeugen)
  for (const c of cs) {
    const corr = Math.max(0, c.depth - SLOP) * BETA;
    if (!corr) continue;
    const wa = invM(c.A), wb = c.B ? invM(c.B) : 0, tot = wa + wb;
    if (!tot) continue;
    if (wa) c.A.x = add(c.A.x, mul(c.n, (corr * wa) / tot));
    if (wb) c.B.x = sub(c.B.x, mul(c.n, (corr * wb) / tot));
  }
  // Ruhe erkennen: ruhende Körper werden eingefroren (wie „sleep“ in Physik-Bibliotheken)
  for (const b of bodies) {
    if (fixed(b)) continue;
    const slow = len(b.v) < 0.12 && len(b.w) < 0.6 && b.x[2] < b.sh.radius;
    b.calm = slow ? b.calm + DT : 0;
    if (b.calm > 0.15) { b.sleep = true; b.v = [0, 0, 0]; b.w = [0, 0, 0]; }
  }
  return cs.length;
}
// Simulation laufen lassen und aufzeichnen
export function simulate(specs, maxT = 4, env = null) {
  const bodies = specs.map(makeBody);
  const frames = [];
  const rec = () => frames.push(bodies.map((b) => ({ x: b.x.slice(), q: b.q.slice() })));
  rec();
  let n = 0;
  const hits = [], last = new Map();
  for (; n * DT < maxT; n++) {
    const h = [];
    step(bodies, h, env);
    // Aufpralle für den Ton: je Paar höchstens einer alle 70 ms, mit der stärksten Geschwindigkeit
    const best = new Map();
    for (const e of h) {
      const key = e.B ? `${bodies.indexOf(e.A)}-${bodies.indexOf(e.B)}` : `${bodies.indexOf(e.A)}`;
      if (!best.has(key) || best.get(key).v < e.v) best.set(key, { ...e, key });
    }
    for (const e of best.values()) {
      const t = n * DT;
      if (last.has(e.key) && t - last.get(e.key) < 0.07) continue;
      last.set(e.key, t);
      hits.push({ t, v: e.v, floor: !e.B, a: bodies.indexOf(e.A), b: e.B ? bodies.indexOf(e.B) : -1 });
    }
    if ((n + 1) % REC === 0) rec();
    if (bodies.every(fixed)) break;
  }
  if ((n + 1) % REC !== 0) rec();
  return { frames, hits, fps: 1 / (DT * REC), bodies, done: bodies.every(fixed) };
}
// Eindringtiefe zwischen zwei Körpern in gegebener Lage (für die Prüfung nach dem Umbeschriften)
export function penetration(kA, xA, RA, kB, xB, RB) {
  const A = { sh: SHAPES[kA], x: xA, R: RA }, B = { sh: SHAPES[kB], x: xB, R: RB };
  const out = [];
  pairContacts(A, B, out, 0);
  return out.reduce((m, c) => Math.max(m, c.depth), 0);
}

// ---------- Wurf planen ----------
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// Restliche Schräglage am Ende: kleinste Drehung, die die nächstliegende Seite genau nach oben
// (Würfel) bzw. unten (Pyramide) legt – nur Bruchteile eines Grads
function tiltFix(kind, R) {
  const want = kind === 'cube' ? [0, 0, 1] : [0, 0, -1];
  const local = m3vec(m3T(R), want);
  const ns = kind === 'cube' ? Object.values(CUBE_NORMALS) : TETRA_NORMALS;
  let best = ns[0];
  for (const n of ns) if (dot(n, local) > dot(best, local)) best = n;
  const cur = m3vec(R, best);
  const ax = cross(cur, want), s = len(ax), c = dot(cur, want);
  return { axis: s > 1e-9 ? mul(ax, 1 / s) : [1, 0, 0], ang: Math.atan2(s, c), cos: c };
}

// Lage eines Körpers zur Zeit t (Sekunden)
export function poseAt(tr, t) {
  const f = Math.min(tr.frames.length - 1, Math.max(0, t * tr.fps));
  const i = Math.floor(f), j = Math.min(tr.frames.length - 1, i + 1), u = f - i;
  const A = tr.frames[i], B = tr.frames[j];
  let x = add(mul(A.x, 1 - u), mul(B.x, u));
  let R = quatToM(nlerpQ(A.q, B.q, u));
  if (tr.fix) {
    const kt = smooth((t - (tr.T - 0.25)) / 0.25);
    R = m3mul(rotAxis(tr.fix.tilt.axis, kt * tr.fix.tilt.ang), R);
    x = [x[0], x[1], x[2] + kt * tr.fix.dz];
  }
  return { x, R };
}

// Einen Wurf in die Schale rechnen. items: [{ part, kind, static?: { x, R } }] – geworfen werden die
// Teile ohne „static“. env: { R, yP } (Schale, siehe floorContacts). Die Würfel fliegen von schräg
// unten über das Brett, fallen in die Schale und bleiben liegen, wo die Physik sie hinlegt.
// Liefert { tracks, T, hits } oder null.
export function planThrow(items, env, { side = 1, startDist = 7, rnd = Math.random, tries = 12 } = {}) {
  const thrown = items.filter((it) => !it.static);
  if (!thrown.length) return null;
  const randQ = () => mToQuat(rotAxis([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], rnd() * Math.PI * 2));
  const inner = env.R - 0.8; // Ziel: irgendwo im oberen Teil der Schale
  for (let attempt = 0; attempt < tries; attempt++) {
    const sd = attempt % 2 ? -side : side;
    // Abwurf: schräg unten außerhalb des Bretts, aus einer Hand (dicht beieinander)
    const ang = Math.PI / 2 + sd * (0.35 + rnd() * 0.4); // Richtung von der Mitte zur Hand (y nach unten)
    const hand = [Math.cos(ang) * startDist, Math.sin(ang) * startDist];
    const aim = [(rnd() - 0.5) * inner * 0.3, -inner * (0.3 + rnd() * 0.4)];
    const tf = 0.42 + rnd() * 0.12; // Flugzeit bis zum ersten Aufschlag
    const specs = items.map((it) => {
      if (it.static) return { kind: it.kind, static: true, x: it.static.x, q: mToQuat(it.static.R), v: [0, 0, 0], w: [0, 0, 0] };
      const k = thrown.indexOf(it);
      const z0 = 2.6 + rnd() * 0.8;
      // nebeneinander wie die Ziele, dazu hintereinander gestaffelt, damit sie sich beim Abwurf nicht berühren
      const lat = (k - (thrown.length - 1) / 2) * 1.05, back = k * 1.9 + rnd() * 0.3;
      const start = [hand[0] + Math.cos(ang) * back - Math.sin(ang) * lat, hand[1] + Math.sin(ang) * back + Math.cos(ang) * lat, z0];
      const tgt = [aim[0] - Math.sin(ang) * lat + (rnd() - 0.5) * 0.3, aim[1] + Math.cos(ang) * lat + (rnd() - 0.5) * 0.6];
      // Flugbahn: so flach wie möglich, aber über den erhöhten Ring hinweg in die Schale
      let v;
      // alle gleich schnell: die hinteren landen etwas später, so fliegen sie wie ein Zug ohne Zusammenstoß
      const tfk = tf * (1 + back / Math.hypot(hand[0] - aim[0], hand[1] - aim[1]));
      for (let f = tfk; f < 1.4; f += 0.03) {
        v = [(tgt[0] - start[0]) / f, (tgt[1] - start[1]) / f, (0.5 - z0 + 0.5 * P.G * f * f) / f];
        // Zeitpunkt, an dem der Würfel den Rand der Schale überquert
        const d0 = Math.hypot(start[0], start[1]), d1 = Math.hypot(tgt[0], tgt[1]);
        const tc = (f * (d0 - env.R)) / Math.max(0.1, d0 - d1);
        if (z0 + v[2] * tc - 0.5 * P.G * tc * tc > 1.2) break;
      }
      const spin = 18 + rnd() * 16;
      const ax = norm([(rnd() - 0.5) * 2, (rnd() - 0.5) * 2, (rnd() - 0.5) * 0.8]);
      return { kind: it.kind, x: start, v, w: mul(ax, spin), q: randQ() };
    });
    // Startlagen dürfen sich nicht berühren
    let clash = false;
    for (let a = 0; a < specs.length; a++) for (let b = a + 1; b < specs.length; b++) {
      if (specs[a].static && specs[b].static) continue;
      if (len(sub(specs[a].x, specs[b].x)) < SHAPES[specs[a].kind].radius + SHAPES[specs[b].kind].radius + 0.1) clash = true;
    }
    if (clash) continue;
    const sim = simulate(specs, 4, env);
    if (!sim.done) continue;
    const T = (sim.frames.length - 1) / sim.fps;
    const last = sim.frames[sim.frames.length - 1];
    // gültig: alle geworfenen Teile liegen flach auf dem Boden der Schale
    const ok = thrown.every((it) => {
      const k = items.indexOf(it), e = last[k];
      return tiltFix(it.kind, quatToM(e.q)).cos > 0.985 && Math.hypot(e.x[0], e.x[1]) < env.R - 0.3
        && e.x[1] < env.yP - 0.3 && e.x[2] < SHAPES[it.kind].restZ + 0.05;
    });
    if (!ok) continue;
    const tracks = thrown.map((it) => {
      const k = items.indexOf(it);
      const frames = sim.frames.map((fr) => fr[k]);
      const end = frames[frames.length - 1];
      return { part: it.part, kind: it.kind, frames, fps: sim.fps, T,
        fix: { tilt: tiltFix(it.kind, quatToM(end.q)), dz: SHAPES[it.kind].restZ - end.x[2] } };
    });
    const hits = sim.hits.map((h) => ({ t: h.t, v: h.v, floor: h.floor, dice: h.b >= 0 }));
    return { tracks, T, hits };
  }
  return null;
}
