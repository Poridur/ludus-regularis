// Zeichnet die drei Vokalwürfel und die Konsonanten-Pyramide als SVG (Belegung wie in src/logic.js).
// Englische Fassung für das Paper: node tools/dice-svg.mjs en > docs/wuerfel-en.svg
// Aufruf: node tools/dice-svg.mjs > docs/wuerfel.svg
import { dieFace, TETRA } from '../src/logic.js';
const EN = process.argv[2] === 'en';
const T = EN
  ? { title: "Wibold's dice: vowels by number of pips, consonants on the pyramid", die: 'Die', pyr: 'Pyramid', r1: 'the face it', r2: 'rests on is read',
      f1: 'Each face carries as many vowels as it has pips, in the cycle A E I O V.', f2: 'After Gesta episcoporum Cameracensium I 89, MGH SS 7, p. 436.' }
  : { title: 'Wibolds Würfel: Vokale nach Augenzahl, Konsonanten auf der Pyramide', die: 'Würfel', pyr: 'Pyramide', r1: 'gelesen wird', r2: 'die untere Seite',
      f1: 'Jede Seite trägt so viele Vokale, wie sie Augen hat, im Kreis A E I O V.', f2: 'Nach Gesta episcoporum Cameracensium I 89, MGH SS 7, S. 436.' };

const S = 64, GAP = 12, LEFT = 150, TOP = 56, ROW = 92;
const SPOTS = {
  1: [[0.5, 0.5]], 2: [[0.28, 0.28], [0.72, 0.72]], 3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.3, 0.22], [0.7, 0.22], [0.3, 0.5], [0.7, 0.5], [0.3, 0.78], [0.7, 0.78]],
};
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
const W = LEFT + 6 * S + 5 * GAP + 30, H = TOP + 3 * ROW + 150;
const o = [];
o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Georgia, 'Times New Roman', serif">`);
o.push(`<rect width="${W}" height="${H}" rx="14" fill="#f4e6c2"/>`);
o.push(`<text x="${W / 2}" y="32" text-anchor="middle" font-size="16" font-style="italic" fill="#3a2616">${T.title}</text>`);
for (let k = 1; k <= 6; k++) {
  o.push(`<text x="${LEFT + (k - 1) * (S + GAP) + S / 2}" y="${TOP - 6}" text-anchor="middle" font-size="14" fill="#a8321f">${ROMAN[k]}</text>`);
}
for (let d = 0; d < 3; d++) {
  const y = TOP + d * ROW;
  o.push(`<text x="20" y="${y + S / 2 + 6}" font-size="17" fill="#3a2616">${T.die} ${d + 1}</text>`);
  for (let p = 1; p <= 6; p++) {
    const x = LEFT + (p - 1) * (S + GAP);
    o.push(`<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="11" fill="#fffaf0" stroke="#8a6a3a" stroke-width="1.5"/>`);
    const letters = dieFace(d, p);
    const fs = letters.length > 4 ? 15 : letters.length > 1 ? 18 : 26;
    letters.forEach((ch, j) => {
      const [sx, sy] = SPOTS[letters.length][j];
      o.push(`<text x="${x + sx * S}" y="${y + sy * S + fs * 0.35}" text-anchor="middle" font-size="${fs}" font-style="italic" fill="#3a2616">${ch === 'u' ? 'v' : ch}</text>`);
    });
  }
}
const ty = TOP + 3 * ROW + 10;
o.push(`<text x="20" y="${ty + 50}" font-size="17" fill="#3a2616">${T.pyr}</text>`);
o.push(`<text x="20" y="${ty + 72}" font-size="13" fill="#6b5536">${T.r1}</text>`);
o.push(`<text x="20" y="${ty + 88}" font-size="13" fill="#6b5536">${T.r2}</text>`);
TETRA.forEach((side, k) => {
  const cx = LEFT + 50 + k * 100, h = 84, w = 96;
  o.push(`<path d="M${cx} ${ty} L${cx + w / 2} ${ty + h} L${cx - w / 2} ${ty + h} Z" fill="#ead6a6" stroke="#8a6a3a" stroke-width="1.5" stroke-linejoin="round"/>`);
  const pos = [[0, 30], [-20, 70], [20, 70], [0, 52]];
  side.forEach((ch, j) => o.push(`<text x="${cx + pos[j][0]}" y="${ty + pos[j][1]}" text-anchor="middle" font-size="17" font-style="italic" fill="#3a2616">${ch}</text>`));
});
o.push(`<text x="${W / 2}" y="${H - 30}" text-anchor="middle" font-size="12" fill="#6b5536">${T.f1}</text>`);
o.push(`<text x="${W / 2}" y="${H - 13}" text-anchor="middle" font-size="12" fill="#6b5536">${T.f2}</text>`);
o.push('</svg>');
console.log(o.join('\n'));
