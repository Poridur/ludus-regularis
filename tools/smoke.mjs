// Rauchtest im echten Browser: lädt die App, spielt einige Züge, prüft auf Fehler, macht Bildschirmfotos.
// Aufruf: node tools/smoke.mjs [Ausgabeordner]
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const OUT = process.argv[2] || path.join(ROOT, 'docs');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer(async (q, r) => {
  try {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const body = await readFile(path.join(ROOT, p));
    r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'text/html' });
    r.end(body);
  } catch { r.writeHead(404); r.end(); }
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(name, viewport, setup, turns, stopAtReading) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`); });
  await page.setViewport(viewport);
  await page.goto(url);
  await page.evaluate((s) => {
    localStorage.clear();
    localStorage.setItem('tugendspiel.v1', JSON.stringify({ seenRules: true, settings: { fast: true, sound: false, lang: 'de' }, setup: s }));
  }, setup);
  await page.reload();
  await sleep(500);
  for (let i = 0; i < turns; i++) {
    // Mensch würfelt; bei Nachwurf-Möglichkeit „Weiter“
    if (stopAtReading && await page.evaluate(() => !document.getElementById('reader').hidden)) break;
    if (stopAtReading === 'preview' && await page.evaluate(() => document.getElementById('btn-roll').textContent === 'Weiter')) {
      const pt = await page.evaluate(() => { const r = window.__L.parts[0], c = document.getElementById('fx').getBoundingClientRect(); return { x: c.left + r.x, y: c.top + r.y }; });
      await page.mouse.click(pt.x, pt.y);
      await sleep(400);
      break;
    }
    if (stopAtReading === 'quiz' && await page.evaluate(() => !document.getElementById('c-quiz').hidden)) break;
    if (await page.evaluate(() => document.getElementById('over').open)) break;
    await page.evaluate(() => {
      const quiz = document.querySelector('#c-quiz:not([hidden]) button');
      if (quiz) return quiz.click();
      // beim Lesen passen; die Lösung mit „Weiter“ schließen
      if (!document.getElementById('reader').hidden) {
        const pass = document.getElementById('r-pass');
        return (pass.hidden ? document.getElementById('r-read') : pass).click();
      }
      const b = document.getElementById('btn-roll'); if (!b.disabled) b.click();
    });
    await sleep(1200);
  }
  await sleep(800);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  const info = await page.evaluate(() => ({ status: document.getElementById('status').textContent, chips: Array.from(document.querySelectorAll('.chip')).map((c) => c.textContent), card: document.getElementById('card').innerText.replace(/\n+/g, ' | ') }));
  console.log(name, JSON.stringify(info));
  await page.close();
}

const base = { players: [{ name: 'Du', cpu: false }, { name: 'Bruder Notker', cpu: true }], end: 'sext', rounds: 12, target: 10, scoring: 'count', unions: 'all21', reroll: true, wreaths: false, read: true };
const phone = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
await run('iphone-summe', phone, { ...base, mode: 'summe' }, 6);
await run('iphone-vorschau', phone, { ...base, mode: 'augen', players: [{ name: 'Du', cpu: false }] }, 40, 'preview');
await run('ipad-gruppe-ende', { width: 1180, height: 820, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  { ...base, mode: 'vokal', rounds: 4, learn: true, talk: true, reroll: true,
    players: [{ name: 'Anna', cpu: false }, { name: 'Ben', cpu: false }, { name: 'Clara', cpu: false }, { name: 'Bruder Notker', cpu: true }] }, 80);
await run('iphone-quiz', phone, { ...base, mode: 'summe', learn: true, talk: true, players: [{ name: 'Du', cpu: false }] }, 10, 'quiz');
await run('iphone-vokal-lesen', phone, { ...base, mode: 'vokal' }, 3, true);
await run('iphone-augen-punkte', phone, { ...base, mode: 'augen', scoring: 'points', reroll: true }, 8);
await run('ipad-rad-alle', { width: 1180, height: 820, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  { ...base, mode: 'rad', end: 'all', players: [...base.players, { name: 'Anna', cpu: false }, { name: 'Schwester Hrotsvit', cpu: true }] }, 30);
await browser.close();
srv.close();
if (errors.length) { console.error('FEHLER:\n' + errors.join('\n')); process.exit(1); }
console.log('ok');
process.exit(0);
