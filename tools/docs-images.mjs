// Erzeugt die Bilder für das README (docs/*.jpg) mit Google Chrome. Aufruf: node tools/docs-images.mjs
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer(async (q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  let body;
  try { body = await readFile(path.join(ROOT, p)); } catch { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'text/html' });
  r.end(body);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const phone = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const ipad = { width: 1180, height: 820, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const base = { end: 'sext', rounds: 8, target: 10, scoring: 'count', unions: 'all21', reroll: true, wreaths: false, read: true, learn: false, talk: false };
const shot = (page, name) => page.screenshot({ path: path.join(ROOT, 'docs', name), type: 'jpeg', quality: 86 });

async function open(viewport, setup) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.goto(url);
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('tugendspiel.v1', JSON.stringify({ seenRules: true, settings: { sound: false, blanks: true }, setup: s })); }, setup);
  await page.reload();
  await sleep(700);
  return page;
}
// Spielt, bis stop() wahr ist (oder die Partie endet)
async function play(page, stop, max = 200) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate(stop)) return true;
    await page.evaluate(() => {
      const quiz = document.querySelector('#c-quiz:not([hidden]) button'); if (quiz) return quiz.click();
      if (!document.getElementById('reader').hidden) { const p = document.getElementById('r-pass'); return (p.hidden ? document.getElementById('r-read') : p).click(); }
      const b = document.getElementById('btn-roll'); if (!b.disabled && b.textContent !== 'Noch einmal') b.click();
    });
    await sleep(700);
  }
  return false;
}
const visible = (id) => `!document.getElementById('${id}').hidden`;

let page = await open(phone, { ...base, mode: 'summe', players: [{ name: 'Du', cpu: false }] });
await play(page, () => document.querySelectorAll('#ring').length && window.__shots === undefined && (window.__n = (window.__n || 0) + 1) > 4);
await sleep(2200); await shot(page, 'handy-summe.jpg'); await page.close();

page = await open(phone, { ...base, mode: 'vokal', players: [{ name: 'Du', cpu: false }] });
await play(page, new Function(`return ${visible('reader')};`));
await sleep(400); await shot(page, 'handy-lesen.jpg'); await page.close();

page = await open(phone, { ...base, mode: 'augen', players: [{ name: 'Du', cpu: false }] });
for (let i = 0; i < 60; i++) {
  const t = await page.evaluate(() => document.getElementById('btn-roll').textContent);
  if (t === 'Weiter') {
    const pt = await page.evaluate(() => { const r = window.__L.parts[2], c = document.getElementById('fx').getBoundingClientRect(); return { x: c.left + r.x, y: c.top + r.y }; });
    await page.mouse.click(pt.x, pt.y); await sleep(500); break;
  }
  await page.evaluate(() => { const b = document.getElementById('btn-roll'); if (!b.disabled) b.click(); });
  await sleep(1300);
}
await shot(page, 'handy-vorschau.jpg'); await page.close();

const group = { ...base, mode: 'summe', talk: true, rounds: 6, players: [
  { name: 'Anna', cpu: false }, { name: 'Ben', cpu: false }, { name: 'Clara', cpu: false }, { name: 'David', cpu: false }, { name: 'Bruder Notker', cpu: true }] };
page = await open(ipad, group);
await play(page, () => document.getElementById('btn-roll').textContent === 'Weiter' && document.querySelectorAll('.chip .val').length && Array.from(document.querySelectorAll('.chip .val')).filter((v) => +v.textContent.replace('♥', '') > 0).length >= 4);
await sleep(1600); await shot(page, 'ipad-gruppe.jpg');
await play(page, () => document.getElementById('over').open, 400);
await sleep(900);
await shot(page, 'ipad-ende.jpg'); await page.close();

await browser.close(); srv.close();
console.log('Bilder erzeugt'); process.exit(0);
