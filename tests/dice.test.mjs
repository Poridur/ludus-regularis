// Tests der Würfel-Physik: Würfe enden flach in der Schale, ohne Durchdringung; Umbeschriften trifft den Wert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planThrow, poseAt, penetration, m3mul, m3vec, CUBE_NORMALS, TETRA_NORMALS } from '../src/dicephys.js';
import { relabel } from '../src/dice3d.js';

// fester Zufall, damit die Tests wiederholbar sind
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const items = (n) => Array.from({ length: n }, (_, k) => ({ part: k, kind: k < 3 ? 'cube' : 'tetra' }));
const envFor = (n) => { const C = n === 4 ? 2.82 : 2.37; return { R: C, yP: 0.22 * C }; };

test('Würfe enden flach in der Schale und ohne Durchdringung', () => {
  for (let i = 0; i < 12; i++) {
    const n = i % 2 ? 4 : 3, env = envFor(n);
    const plan = planThrow(items(n), env, { rnd: rng(i + 1), startDist: 9, tries: 30 });
    assert.ok(plan, `Wurf ${i} geplant`);
    assert.ok(plan.T > 0.3 && plan.T < 4, `Dauer ${plan.T}`);
    assert.ok(plan.hits.length > 0, 'Aufpralle für den Ton');
    const end = plan.tracks.map((tr) => ({ kind: tr.kind, ...poseAt(tr, tr.T) }));
    for (const e of end) {
      assert.ok(Math.hypot(e.x[0], e.x[1]) < env.R && e.x[1] < env.yP, 'in der Schale');
      const ns = e.kind === 'cube' ? Object.values(CUBE_NORMALS) : TETRA_NORMALS;
      const want = e.kind === 'cube' ? 1 : -1;
      assert.ok(ns.some((nn) => m3vec(e.R, nn)[2] * want > 0.9999), 'liegt flach');
    }
    for (let a = 0; a < end.length; a++) for (let b = a + 1; b < end.length; b++) {
      assert.ok(penetration(end[a].kind, end[a].x, end[a].R, end[b].kind, end[b].x, end[b].R) < 0.03, 'keine Durchdringung am Ende');
    }
  }
});

test('Nachwurf: nur der geworfene Würfel bewegt sich', () => {
  const env = envFor(3);
  const first = planThrow(items(3), env, { rnd: rng(7), startDist: 9, tries: 30 });
  const ends = first.tracks.map((tr) => ({ part: tr.part, ...poseAt(tr, tr.T) }));
  const again = items(3).map((it) => {
    const e = ends.find((x) => x.part === it.part);
    return it.part === 1 ? it : { ...it, static: { x: e.x, R: e.R } };
  });
  const plan = planThrow(again, env, { rnd: rng(9), startDist: 9, tries: 30 });
  assert.ok(plan);
  assert.deepEqual(plan.tracks.map((t) => t.part), [1]);
});

test('Umbeschriften legt jeden Wert nach oben (Würfel) bzw. unten (Pyramide)', () => {
  const plan = planThrow(items(4), envFor(4), { rnd: rng(3), startDist: 9, tries: 30 });
  for (const tr of plan.tracks) {
    const R = poseAt(tr, tr.T).R;
    const values = tr.kind === 'cube' ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3];
    for (const v of values) {
      const S = relabel(tr.kind, R, v);
      const n = tr.kind === 'cube' ? CUBE_NORMALS[v] : TETRA_NORMALS[v];
      const z = m3vec(m3mul(R, S), n)[2];
      assert.ok(tr.kind === 'cube' ? z > 0.999 : z < -0.999, `${tr.kind} ${v}`);
    }
  }
});
