// Unabhängige Nachrechnung aller Zahlen der Forschungsnotiz (docs/paper.md).
// Rechnet mit ganzen Zahlen und Brüchen (BigInt), ohne den Spielcode zu benutzen,
// und vergleicht am Ende mit src/logic.js. Aufruf: node tools/rechnung.mjs
import { VIRTUES } from '../src/virtues.js';
import { judge, karitasHit } from '../src/logic.js';

// ---------- Brüche ----------
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
const F = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const add = (x, y) => F(x.n * y.d + y.n * x.d, x.d * y.d);
const mul = (x, y) => F(x.n * y.n, x.d * y.d);
const eq = (x, y) => x.n === y.n && x.d === y.d;
const num = (x) => Number(x.n) / Number(x.d);
const pct = (x, k = 3) => (num(x) * 100).toFixed(k).replace('.', ',') + ' %';
const str = (x) => `${x.n}/${x.d}`;

// ---------- Würfel nach Wibold (MGH SS 7, S. 436) ----------
// „in prima A, in secunda E, tertia I, ab asse incipiens, directo semper scribatur tramine, et eodem apice finiatur“:
// Jeder Würfel trägt 1+2+…+6 = 21 Vokale, viermal der Kreis A E I O V und am Ende wieder der Anfangsbuchstabe.
const VOW = 'aeiou';
function faces(start) {
  const seq = Array.from({ length: 21 }, (_, k) => VOW[(start + k) % 5]);
  const out = []; let k = 0;
  for (let p = 1; p <= 6; p++) { out.push(seq.slice(k, k + p)); k += p; }
  return out;
}
const DIE = [faces(0), faces(1), faces(2)];
const TET = ['bcdf', 'ghkl', 'mnpr', 'stxz'];
// Prüfung der Regel „eodem apice finiatur“
for (let d = 0; d < 3; d++) if (DIE[d][5][5] !== DIE[d][0][0]) throw new Error('Würfel endet nicht mit dem Anfangsvokal');

// I und V: Vokal, außer am Wortanfang vor einem Vokal (Iustitia, Iudicium, Vigilantia → konsonantisch)
function needVowels(word) {
  const w = word.toLowerCase().replace(/j/g, 'i').replace(/v/g, 'u'); const o = [];
  for (let k = 0; k < w.length; k++) {
    const c = w[k]; if (!VOW.includes(c)) continue;
    if (k === 0 && (c === 'i' || c === 'u') && VOW.includes(w[1])) continue;
    o.push(c);
  }
  return o;
}
const multisetOk = (need, got) => { const p = got.slice(); for (const c of need) { const k = p.indexOf(c); if (k < 0) return false; p.splice(k, 1); } return true; };
const consSides = (word) => TET.map((t) => [...t].some((c) => word.toLowerCase().includes(c)));

const key = (a) => a.slice().sort((x, y) => x - y).join('');
const BY = new Map(VIRTUES.map((v) => [key(v.dice), v]));

// ---------- 1. Einzelwahrscheinlichkeiten (geordnete Würfe 6^3 × 4 Pyramidenseiten = 864) ----------
// Karitas: zweiter Wurf aller drei Würfel; gewonnen, wenn er mindestens ein A zeigt (Lesart wie Cardoso).
let noA = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++)
  if (![...DIE[0][a - 1], ...DIE[1][b - 1], ...DIE[2][c - 1]].includes('a')) noA++;
const pAnyA = F(216 - noA, 216);
// Varianten aus Colveners Anm. 41 (MGH S. 437): (a) zweiter Wurf allein zeigt zwei A und ein I; (b) nur der E-Würfel neu, er muss A zeigen
let aaI = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) {
  const g = [...DIE[0][a - 1], ...DIE[1][b - 1], ...DIE[2][c - 1]]; if (multisetOk(['a', 'a', 'i'], g)) aaI++; }
const pAAI = F(aaI, 216);
const pE = F(DIE[1].filter((f) => f.includes('a')).length, 6);

const P = new Map(), throwP = new Map(), arr = new Map();
for (const v of VIRTUES) { P.set(v.la, F(0)); throwP.set(v.la, F(0)); arr.set(v.la, { ok: 0, all: 0 }); }
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) {
  const v = BY.get(key([a, b, c]));
  throwP.set(v.la, add(throwP.get(v.la), F(1, 216)));
  const got = [...DIE[0][a - 1], ...DIE[1][b - 1], ...DIE[2][c - 1]];
  const vok = multisetOk(needVowels(v.la), got);
  const s = arr.get(v.la); s.all++; if (vok) s.ok++;
  for (let t = 0; t < 4; t++) {
    if (!consSides(v.la)[t]) continue;
    if (v.la === 'Karitas') P.set(v.la, add(P.get(v.la), mul(F(1, 864), pAnyA)));
    else if (vok) P.set(v.la, add(P.get(v.la), F(1, 864)));
  }
}
let total = F(0); for (const v of VIRTUES) total = add(total, P.get(v.la));

// ---------- 2. Vergleich mit dem Spielcode ----------
const free = new Array(56).fill(-1); const game = new Array(56).fill(0);
let kHit = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (karitasHit([a, b, c])) kHit++;
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) for (let t = 0; t < 4; t++)
  for (const [k2, w] of [[[1, 1, 1], kHit / 216], [[2, 1, 2], 1 - kHit / 216]]) {
    const r = judge('vokal', { dice: [a, b, c], tetra: t, karitas2: k2 }, free, 0);
    if (r.ok) game[r.v] += w / 864;
  }
const codeDiff = VIRTUES.filter((v) => Math.abs(game[v.i] - num(P.get(v.la))) > 1e-12).map((v) => v.la);

// ---------- 3. Cardoso 2023, Tabelle 3 (S. 58) ----------
const CARDOSO = {
  Karitas: 0.334, Fides: 0.231, Spes: 0.694, Iustitia: 0.116, Prudentia: 1.042, Temperantia: 0.694, Fortitudo: 0.694,
  Pax: 0.694, Castitas: 0.231, Misericordia: 0.347, Obedientia: 0.347, Timor: 0.463, Providentia: 0.347, Discretio: 0.694,
  Perseverancia: 0.347, Bonitas: 1.042, Modestia: 1.042, Longanimitas: 0.347, Mansuetudo: 1.042, Benignitas: 1.389,
  Sapientia: 0.694, Compunctio: 0.347, Gaudium: 0.694, Sobrietas: 0.694, Delectatio: 0.694, Suavitas: 0.116, Astutia: 0.231,
  Simplicitas: 0.463, Hospitalitas: 0.694, Parcitas: 0.694, Patientia: 0.231, Zelus: 0.694, Paupertas: 0.463, Lenitas: 1.042,
  Virginitas: 0.694, Reverentia: 0.463, Pietas: 0.231, Indulgentia: 0.926, Oratio: 0.463, Amor: 0.347, Iudicium: 0.231,
  Vigilantia: 0.347, Mortificatio: 0.694, Innocentia: 1.042, Contricio: 1.042, Confessio: 1.042, Maturitas: 0.231,
  Sollicitudo: 1.042, Constantia: 1.042, Intellectus: 1.389, Suspiratio: 0.694, Fletus: 1.042, Hilaritas: 0.347,
  Compassio: 1.042, Continentia: 1.042, Humilitas: 0.347,
};
const r3 = (x) => Math.round(num(x) * 100000) / 1000; // auf drei Nachkommastellen in Prozent
const kind = (v) => new Set(v.dice).size; // 1 = Pasch aus drei, 2 = zwei gleiche, 3 = drei verschiedene
const same = [], differ = [];
for (const v of VIRTUES) (Math.abs(r3(P.get(v.la)) - CARDOSO[v.la]) < 0.0005 ? same : differ).push(v);
// Modell „halbes Gewicht“: Würfe aus drei verschiedenen Zahlen mit 3/216 statt 6/216
const half = (v) => kind(v) === 3 ? mul(P.get(v.la), F(1, 2)) : P.get(v.la);
const halfSame = VIRTUES.filter((v) => Math.abs(r3(half(v)) - CARDOSO[v.la]) < 0.0005);
const halfRest = VIRTUES.filter((v) => !halfSame.includes(v));
const weightSum = VIRTUES.reduce((s, v) => add(s, kind(v) === 3 ? F(3, 216) : throwP.get(v.la)), F(0));
let cTotal = 0; for (const v of VIRTUES) cTotal += CARDOSO[v.la];

// ---------- 3b. Pulskamp & Otero 2014, Tabelle 3 (Anzahl der 864 Ergebnisse je Tugend; NULL = 447) ----------
const PO = {
  Karitas: 2, Fides: 2, Spes: 6, Iustitia: 1, Prudentia: 9, Temperantia: 6, Fortitudo: 3, Pax: 12, Castitas: 4, Misericordia: 6,
  Obedientia: 6, Timor: 4, Providentia: 9, Discretio: 12, Perseverancia: 4, Bonitas: 9, Modestia: 18, Longanimitas: 6,
  Mansuetudo: 9, Benignitas: 24, Sapientia: 6, Compunctio: 3, Gaudium: 6, Sobrietas: 6, Delectatio: 6, Suavitas: 1, Astutia: 2,
  Simplicitas: 8, Hospitalitas: 12, Parcitas: 18, Patientia: 2, Zelus: 12, Paupertas: 8, Lenitas: 9, Virginitas: 12, Reverentia: 4,
  Pietas: 2, Indulgentia: 8, Oratio: 4, Amor: 3, Iudicium: 2, Vigilantia: 6, Mortificatio: 12, Innocentia: 9, Contricio: 18,
  Confessio: 9, Maturitas: 2, Sollicitudo: 9, Constantia: 9, Intellectus: 12, Suspiratio: 12, Fletus: 9, Hilaritas: 3,
  Compassio: 9, Continentia: 9, Humilitas: 3,
};
const poDiff = VIRTUES.filter((v) => !eq(P.get(v.la), F(PO[v.la], 864)));
// Ihre zwei Entscheidungen: ein beliebiger Würfel wird neu geworfen (A auf 4 von 6 Seiten), Schreibung Perseverantia (mit t, wie im Fließtext S. 435)
const PO_MODEL = new Map();
for (const v of VIRTUES) {
  if (v.la === 'Karitas') { PO_MODEL.set(v.la, mul(F(3, 864), pE)); continue; }
  const word = v.la === 'Perseverancia' ? 'Perseverantia' : v.la; let n = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) {
    if (BY.get(key([a, b, c])) !== v) continue;
    if (multisetOk(needVowels(word), [...DIE[0][a - 1], ...DIE[1][b - 1], ...DIE[2][c - 1]])) n += consSides(word).filter(Boolean).length; }
  PO_MODEL.set(v.la, F(n, 864));
}
const poModelOk = VIRTUES.filter((v) => eq(PO_MODEL.get(v.la), F(PO[v.la], 864))).length;
const poNull = 864 - VIRTUES.reduce((s, v) => s + PO[v.la], 0);

// ---------- 4. Bünde ----------
const sum = (v) => v.dice[0] + v.dice[1] + v.dice[2];
let pairs = 0; for (let i = 0; i < 56; i++) for (let j = i + 1; j < 56; j++) if (sum(VIRTUES[i]) + sum(VIRTUES[j]) === 21) pairs++;
const bySum = {}; for (const v of VIRTUES) bySum[sum(v)] = (bySum[sum(v)] || 0) + 1;

// ---------- 5. Kurze Art: erwartete Würfe bis alle 56 vergeben (ein Spieler) ----------
// Alle Tugenden sind vergeben, wenn jede Summe 3…18 einmal gefallen ist: E = Σ_{S≠∅} (−1)^{|S|+1} / P(S)
const ps = []; for (let s = 3; s <= 18; s++) { let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (a + b + c === s) n++; ps.push(n); }
let E = F(0);
for (let m = 1; m < 1 << 16; m++) { let n = 0, k = 0; for (let i = 0; i < 16; i++) if (m & (1 << i)) { n += ps[i]; k++; } E = add(E, F(k % 2 ? 216 : -216, n)); }

// ---------- Ausgabe ----------
const L = [];
L.push('Würfelbelegung (Wibold):');
for (let d = 0; d < 3; d++) L.push(`  Würfel ${d + 1}: ` + DIE[d].map((f) => f.join('')).join(' | '));
L.push('', `Gesamt: ein Wurf auf leerem Brett bringt eine Tugend mit ${str(total)} = ${pct(total, 4)}`);
L.push(`  ohne Tugend: ${pct(add(F(1), mul(F(-1), total)), 4)}`);
L.push(`Karitas: 1/216 · 3/4 · ${str(pAnyA)} = ${str(P.get('Karitas'))} = ${pct(P.get('Karitas'), 4)}`);
L.push(`  Colvener (a), zweiter Wurf zeigt allein zwei A und ein I: p = ${str(pAAI)}, Karitas = ${pct(mul(F(3, 864), pAAI), 4)}`);
L.push(`  Colvener (b), nur der E-Würfel neu, er zeigt A: p = ${str(pE)}, Karitas = ${pct(mul(F(3, 864), pE), 4)}`);
L.push('', `Spielcode (src/logic.js) stimmt mit dieser Rechnung überein: ${codeDiff.length ? 'NEIN ' + codeDiff.join(', ') : 'ja, alle 56'}`);
L.push('', `Pulskamp & Otero Tabelle 3: gleich ${56 - poDiff.length}/56; abweichend: ` + poDiff.map((v) => `${v.la} (${str(P.get(v.la))} statt ${PO[v.la]}/864)`).join('; '));
L.push(`  mit ihrer Karitas-Lesart und der Schreibung Perseverantia: gleich ${poModelOk}/56, NULL = ${poNull}/864`);
const poVsC = VIRTUES.filter((v) => Math.abs(Math.round(PO[v.la] / 864 * 100000) / 1000 - CARDOSO[v.la]) > 0.0005);
const halfBoth = VIRTUES.filter((v) => kind(v) === 3 && Math.abs(r3(mul(P.get(v.la), F(1, 2))) - CARDOSO[v.la]) < 0.0005 && Math.abs(Math.round(PO[v.la] / 864 / 2 * 100000) / 1000 - CARDOSO[v.la]) < 0.0005);
// Halbierungsmodell mit Cardosos Schreibung Perseverantia (mit t)
const perT = (() => { let n = 0; const v = VIRTUES.find((x) => x.la === 'Perseverancia');
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { if (BY.get(key([a, b, c])) !== v) continue;
    if (multisetOk(needVowels('Perseverantia'), [...DIE[0][a - 1], ...DIE[1][b - 1], ...DIE[2][c - 1]])) n += consSides('Perseverantia').filter(Boolean).length; }
  return F(n, 864 * 2); })();
L.push('', `Pulskamp & Otero gegen Cardoso: verschieden in ${poVsC.length}/56 (${poVsC.map((v) => v.la).join(', ')})`);
L.push(`  halbiert gegenüber beiden Rechnungen: ${halfBoth.length} (alle Würfe aus drei verschiedenen Zahlen außer: ${VIRTUES.filter((v) => kind(v) === 3 && !halfBoth.includes(v)).map((v) => v.la).join(', ')})`);
L.push(`  Halbierungsmodell mit Schreibung Perseverantia: Perseverancia ${pct(perT)} statt ${String(CARDOSO.Perseverancia).replace('.', ',')} % → gleich ${VIRTUES.filter((v) => Math.abs(r3(v.la === 'Perseverancia' ? perT : half(v)) - CARDOSO[v.la]) < 0.0005).length}/56`);
L.push('', `Cardoso Tabelle 3: gleich ${same.length}/56, verschieden ${differ.length}`);
L.push('  verschieden: ' + differ.map((v) => `${v.la} (${v.dice.join('')}; ${pct(P.get(v.la))} statt ${String(CARDOSO[v.la]).replace('.', ',')} %)`).join('; '));
L.push(`  davon Würfe aus drei verschiedenen Zahlen: ${differ.filter((v) => kind(v) === 3).length} von ${VIRTUES.filter((v) => kind(v) === 3).length}`);
L.push(`  Modell „drei verschiedene Zahlen mit 3/216“: gleich ${halfSame.length}/56; Rest: ` +
  halfRest.map((v) => `${v.la} (Modell ${pct(half(v))}, Cardoso ${String(CARDOSO[v.la]).replace('.', ',')} %)`).join('; '));
L.push(`  In diesem Modell summieren sich die Wurf-Wahrscheinlichkeiten der 56 Würfe zu ${str(weightSum)} = ${pct(weightSum, 1)} statt 1`);
L.push(`  Summe von Cardosos Tabelle: ${cTotal.toFixed(3).replace('.', ',')} %`);
L.push('', 'Lesbare Zuordnungen der Abweichler (lesbar/Zuordnungen, Pyramidenseiten):');
for (const n of ['Fortitudo', 'Parcitas', 'Providentia']) {
  const v = VIRTUES.find((x) => x.la === n); const a = arr.get(n);
  L.push(`  ${n}: Vokale ${needVowels(n).join('')}, ${a.ok}/${a.all} geordnete Würfe lesbar, Konsonant passt auf ${consSides(n).filter(Boolean).length}/4 Seiten`);
}
L.push('', `Bünde: ${pairs} Tugendpaare mit Augensumme 21 (Cardosos Tabelle 2 stellt 28 Paare zeilenweise nebeneinander)`);
L.push('  Tugenden je Summe: ' + Object.entries(bySum).map(([s, n]) => `${s}:${n}`).join(' '));
L.push('', `Kurze Art, alle 56 vergeben: erwartet ${num(E).toFixed(2).replace('.', ',')} Würfe (exakter Bruch, Nenner mit ${String(E.d).length} Stellen)`);
// ---------- 6. Volle Regel: erwartete Würfe, bis ein Spieler allein alle 56 hat ----------
// Sammelbildproblem mit ungleichen Wahrscheinlichkeiten: E = ∫_0^∞ (1 − Π_i (1 − e^{−p_i t})) dt (gilt exakt auch für Würfe in Einzelschritten)
function collector(p) {
  const f = (t) => 1 - p.reduce((a, q) => a * (1 - Math.exp(-q * t)), 1);
  let s = 0; const h = 0.05; let t = 0; // Simpson in Abschnitten, bis der Integrand verschwindet
  for (;;) { const a = f(t), m = f(t + h / 2), b = f(t + h); s += (h / 6) * (a + 4 * m + b); t += h; if (b < 1e-13 && t > 10) break; }
  return s;
}
const pSum = ps.map((n) => n / 216);
L.push(`  Gegenprobe Integralformel, kurze Art: ${collector(pSum).toFixed(2).replace('.', ',')} Würfe`);
L.push(`Volle Regel (Vokale), alle 56 vergeben: erwartet ${collector(VIRTUES.map((v) => num(P.get(v.la)))).toFixed(0)} Spielzüge (Zug = Wurf samt möglichem Karitas-Nachwurf)`);
L.push(`Mit den Werten von Pulskamp & Otero: ${collector(VIRTUES.map((v) => PO[v.la] / 864)).toFixed(2).replace('.', ',')} Spielzüge (dort: 1656,05)`);
L.push(`Augen (ohne Lesen), alle 56: erwartet ${collector(VIRTUES.map((v) => num(throwP.get(v.la)))).toFixed(1).replace('.', ',')} Würfe`);

// ---------- 6b. Robustheit: geschriebenes V im Wortinneren als Konsonant ----------
function needVowelsV(word) { // v zählt nie als Vokal; nur u ist Vokal; I am Wortanfang vor Vokal konsonantisch
  const w = word.toLowerCase().replace(/j/g, 'i'); const o = [];
  for (let k = 0; k < w.length; k++) { const c = w[k]; if (!VOW.includes(c)) continue;
    if (k === 0 && c === 'i' && 'aeiouv'.includes(w[1])) continue; o.push(c); }
  return o;
}
const changed = VIRTUES.filter((v) => v.la !== 'Karitas').filter((v) => {
  let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) {
    if (BY.get(key([a, b, c])) !== v) continue;
    if (multisetOk(needVowelsV(v.la), [...DIE[0][a - 1], ...DIE[1][b - 1], ...DIE[2][c - 1]])) n += consSides(v.la).filter(Boolean).length; }
  return !eq(F(n, 864), P.get(v.la));
});
L.push('', `V als Konsonant gelesen: ${changed.length ? 'abweichend bei ' + changed.map((v) => v.la).join(', ') : 'alle 56 Werte unverändert'}`);

// ---------- 7. Mittlere Gewinnwahrscheinlichkeit je Augensumme (Punktwert) ----------
const mean = {}; for (const v of VIRTUES) { const k = sum(v); (mean[k] = mean[k] || []).push(num(P.get(v.la))); }
L.push('', 'Mittlere Wahrscheinlichkeit je Tugend nach Augensumme: ' + Object.entries(mean).map(([k, a]) => `${k}: ${(a.reduce((x, y) => x + y) / a.length * 100).toFixed(3)} %`).join(', '));

// Korrelation Punktwert (Augensumme) – Wahrscheinlichkeit über alle 56 Tugenden (Pearson)
const pearson = (xs, ys) => { const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy); };
const pts = VIRTUES.map((v) => sum(v));
L.push(`Korrelation Punktwert–Wahrscheinlichkeit (Pearson, 56 Tugenden): diese Rechnung r = ${pearson(pts, VIRTUES.map((v) => num(P.get(v.la)))).toFixed(3)}, Cardosos Werte r = ${pearson(pts, VIRTUES.map((v) => CARDOSO[v.la])).toFixed(3)}`);
{ const po = VIRTUES.map((v) => PO[v.la] / 864);
  L.push(`Pulskamp & Otero, Erwartungswert mit 56 Faktoren: ${collector(po).toFixed(4)}, mit 57 (einschließlich NULL 447/864): ${collector([...po, 447 / 864]).toFixed(4)}`); }

// ---------- Anhang: Tabelle für das Paper ----------
L.push('', '| Roll | Virtue | p(roll) | Readable | Faces | P (this note) | P&O 2014 | Cardoso 2023 |', '|---|---|--:|--:|--:|--:|--:|--:|');
const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
for (const v of VIRTUES) {
  const a = arr.get(v.la); const x = P.get(v.la);
  const exact = 864n % x.d === 0n ? `${(x.n * (864n / x.d)).toString()}/864` : `${x.n}/${x.d}`; // Karitas: berechneter Bruch
  const mark = Math.abs(r3(x) - CARDOSO[v.la]) < 0.0005 ? '' : ' \\*';
  L.push(`| ${v.dice.map((d) => R[d]).join('·')} | ${v.la} | ${a.all}/216 | ${v.la === "Karitas" ? "2nd throw 26/27" : a.ok + "/" + a.all} | ${consSides(v.la).filter(Boolean).length}/4 | ${exact} ≈ ${(num(x) * 100).toFixed(3)} % | ${PO[v.la]}/864${eq(x, F(PO[v.la], 864)) ? '' : ' †'} | ${CARDOSO[v.la].toFixed(3)} %${mark} |`);
}
console.log(L.join('\n'));

// Optionaler Langtest: acht Würfe ohne Nachwurf, jeder lesbare Wurf wird erkannt.
// Jede Summe bzw. Tugend kann pro Partie genau einmal einen Treffer liefern.
if (process.argv.includes('--simulation')) {
  const { newGame, throwDice, claimRead, passRead, endTurn } = await import('../src/logic.js');
  const sums = Array(19).fill(0);
  for (const v of VIRTUES) sums[v.pts] += num(throwP.get(v.la));
  const n = 30000, rounds = 8;
  for (const variant of ['summe', 'augen', 'vokal', 'lesen', 'rad']) {
    const mode = variant === 'lesen' ? 'vokal' : variant;
    const probs = mode === 'summe' ? sums : mode === 'rad' ? Array(56).fill(1 / 56)
      : [...(mode === 'augen' ? throwP : P).values()].map(num);
    const expected = probs.reduce((s, p) => s + 1 - (1 - p) ** rounds, 0);
    let seed = 388066, hits = 0, squares = 0;
    const rng = () => (seed = seed * 48271 % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const g = newGame({ mode, rounds, read: variant === 'lesen', reroll: false });
      let count = 0;
      for (let j = 0; j < rounds; j++) {
        const r = throwDice(g, rng);
        if (r.pending && !claimRead(g)) passRead(g);
        if (r.ok) count++;
        endTurn(g);
      }
      if (!g.over) throw Error('Partie ohne Ende');
      hits += count;
      squares += count * count;
    }
    // Streuung über unabhängige Partien, da Züge innerhalb einer Partie zusammenhängen.
    const mean = hits / n, se = Math.sqrt((squares / n - mean ** 2) / (n - 1));
    const z = (mean - expected) / se;
    console.log(variant, n, 'Partien, Soll', expected / rounds, 'Ist', mean / rounds, 'z', z);
    if (Math.abs(z) > 5) throw Error('Trefferquote außerhalb von fünf Standardfehlern');
  }
}
