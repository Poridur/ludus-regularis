// Misst, wie lange eine Partie mit normalen Einstellungen dauert, wenn der Mensch sofort weiterklickt.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer(async (q, r) => {
  try { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'text/html' }); r.end(await readFile(path.join(ROOT, p)));
  } catch { r.writeHead(404); r.end(); }
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const base = { players: [{ name: 'Du', cpu: false }, { name: 'Bruder Notker', cpu: true }], end: 'sext', rounds: 8, target: 10, scoring: 'count', unions: 'all21', reroll: false, wreaths: false, read: true };
for (const [name, setup] of [['Summe 8', { ...base, mode: 'summe' }], ['Augen 12+Nachwurf', { ...base, mode: 'augen', rounds: 12, reroll: true, scoring: 'points' }],
  ['Vokale lesen 8', { ...base, mode: 'vokal' }], ['Summe alle 56', { ...base, mode: 'summe', end: 'all' }]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('tugendspiel.v1', JSON.stringify({ seenRules: true, settings: { sound: false, blanks: true }, setup: s })); }, setup);
  await page.reload();
  const t0 = Date.now(); let taps = 0, reads = 0;
  while (Date.now() - t0 < 240000) {
    const st = await page.evaluate(() => ({ over: document.getElementById('over').open, reading: !document.getElementById('reader').hidden,
      can: !document.getElementById('btn-roll').disabled && document.getElementById('btn-roll').offsetParent !== null }));
    if (st.over) break;
    if (st.reading) { reads++; taps++; await page.click('#r-pass'); }
    else if (st.can) { taps++; await page.click('#btn-roll'); }
    await sleep(150);
  }
  const res = await page.evaluate(() => document.getElementById('over-title').textContent + ' | ' + Array.from(document.querySelectorAll('#over-list li')).map((l) => l.innerText.replace(/\s+/g, ' ')).join(' / '));
  console.log(`${name}: ${((Date.now() - t0) / 1000).toFixed(0)} s, ${taps} Tipps (${reads} Lese-Aufgaben) → ${res}`);
  await page.close();
}
await browser.close(); srv.close(); process.exit(0);
