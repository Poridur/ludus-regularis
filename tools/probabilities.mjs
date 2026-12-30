// Berechnet die Wahrscheinlichkeiten aller 56 Tugenden exakt (leeres Brett) und gibt eine Markdown-Tabelle aus.
// Aufruf: node tools/probabilities.mjs > docs/wahrscheinlichkeiten.md
import { VIRTUES, BY_SUM, diceLabel } from '../src/virtues.js';
import { judge, karitasHit } from '../src/logic.js';

// Cardoso 2023, Tabelle 3 (S. 58), zum Vergleich abgelesen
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

const free = new Array(56).fill(-1);
const augen = new Array(56).fill(0), vokal = new Array(56).fill(0), sum = {};
// Wahrscheinlichkeit, dass der zweite Karitas-Wurf ein A zeigt
let kHit = 0;
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (karitasHit([a, b, c])) kHit++;
const pK = kHit / 216;
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) {
  const s = a + b + c;
  sum[s] = (sum[s] || 0) + 1 / 216;
  augen[judge('augen', { dice: [a, b, c] }, free, 0).v] += 1 / 216;
  for (let t = 0; t < 4; t++) {
    for (const [k2, w] of [[[1, 1, 1], pK], [[2, 1, 2], 1 - pK]]) {
      const r = judge('vokal', { dice: [a, b, c], tetra: t, karitas2: k2 }, free, 0);
      if (r.ok) vokal[r.v] += w / 864;
    }
  }
}
const pct = (p) => (p * 100).toFixed(3).replace('.', ',') + ' %';
const out = [];
out.push('# Wahrscheinlichkeiten der 56 Tugenden', '');
out.push('Exakt berechnet mit `tools/probabilities.mjs` für einen einzelnen Wurf auf leerem Brett. **Augen:** Wahrscheinlichkeit');
out.push('des Wurfs. **Summe:** Wahrscheinlichkeit der Augensumme (sie gewinnt alle Tugenden dieser Summe). **Vokale:** Wurf');
out.push('*und* Lesbarkeit (Vokale aus den drei Würfeln, ein Konsonant auf der Pyramide; bei Karitas mit dem zweiten Wurf).');
out.push('**Rad:** jede Tugend 1/56 = 1,786 %. **Cardoso:** ihre Tabelle 3 (2023, S. 58) zum Vergleich.', '');
out.push('| Wurf | Tugend | Augen | Summe | Vokale | Cardoso | ');
out.push('|---|---|--:|--:|--:|--:|');
let tv = 0, diff = 0;
for (const v of VIRTUES) {
  tv += vokal[v.i];
  const c = CARDOSO[v.la];
  if (Math.abs(c - vokal[v.i] * 100) > 0.0005) diff++;
  out.push(`| ${diceLabel(v)} | ${v.la} | ${pct(augen[v.i])} | ${pct(sum[v.pts])} (${v.pts}) | ${pct(vokal[v.i])} | ${c.toFixed(3).replace('.', ',')} % |`);
}
out.push('', `Mit den Vokalwürfeln bringt ein Wurf auf leerem Brett mit ${pct(tv)} eine Tugend.`);
out.push(`In ${diff} von 56 Zeilen weicht unser Wert von Cardosos Tabelle ab: bei allen 20 Würfen mit drei verschiedenen`);
out.push('Zahlen (meist, auf die veröffentlichte Genauigkeit gerundet, halb so groß) und bei *Fortitudo*. Das Muster ist mit einem');
out.push('Gewicht von 3/216 statt 6/216 für diese Würfe vereinbar; Cardosos Rechenweg lässt sich daraus nicht eindeutig bestimmen.');
out.push('Pulskamp/Otero (2014, Tabelle 3) stimmen in 54 von 56 Werten überein; die zwei Unterschiede (Karitas, Perseverancia)');
out.push('folgen aus ihrer Lesart des zweiten Karitas-Wurfs und der Schreibung *Perseverantia*. Nachrechnung: `tools/rechnung.mjs`.');
out.push(`Karitas: 1/216 × 3/4 (Konsonant K, R, T oder S) × ${kHit}/216 (mindestens ein A im zweiten Wurf) = ${pct(vokal[0])}.`);
console.log(out.join('\n'));
