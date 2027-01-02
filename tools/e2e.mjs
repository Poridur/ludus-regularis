// Aufruf: node tools/e2e.mjs (Chrome ggf. über CHROME wählen)
import { newGame, throwDice } from '../src/logic.js';
import puppeteer from 'puppeteer-core';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import assert from 'node:assert/strict';

const executablePath = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await puppeteer.launch({ executablePath, args: process.env.CHROME_NO_SANDBOX ? ['--no-sandbox'] : [], pipe: true, headless: true });
const errors = [];
const origin = 'https://spiel.test/';
const key = 'tugendspiel.v1';
const types = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

// Nur die Testseite bekommt Einblick in den Modulzustand.
const probe = `
window.spiel = () => ({ phase, g: game(), reading, preview, draw, blankRun, dice3d: use3d(),
  next: t('next'),
  pos: () => (use3d() && d3.pos(0)) || L.parts[0] });
layout();
window.leseprobe = { state, newGame, throwDice, startReading, showSolution, begin: () => { phase = "read"; } };
`;

async function init(page) {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    try {
      assert(req.url().startsWith(origin));
      const path = new URL(req.url()).pathname.slice(1) || 'index.html';
      let body = await readFile(new URL('../' + path, import.meta.url));
      if (path === 'src/main.js') body = body.toString() + probe;
      await req.respond({ body, contentType: types[extname(path)] || 'text/html' });
    } catch (e) { errors.push(e.message); await req.abort(); }
  });
  await page.evaluateOnNewDocument(() => {
    // Dateien kommen direkt aus dem Projekt. Timer einzeln vorspulen.
    delete Navigator.prototype.serviceWorker;
    let now = 0, id = 0, seed = 12345;
    Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    performance.now = () => now;
    const queue = new Map();
    window.setTimeout = (fn, ms = 0) => { queue.set(++id, { fn, at: now + ms }); return id; };
    window.clearTimeout = (i) => queue.delete(i);
    window.tick = (delay) => {
      if (delay) { now += delay; return; }
      const first = [...queue].sort((a, b) => a[1].at - b[1].at)[0];
      if (!first) throw Error('Kein Timer in ' + spiel().phase);
      queue.delete(first[0]);
      now = Math.max(now, first[1].at);
      first[1].fn();
    };
  });
  await page.goto(origin);
}

function play(log, reloads, watch) {
  const $ = (id) => document.getElementById(id);
  const check = (ok, msg) => { if (!ok) throw Error(msg + ' / ' + spiel().phase + ' / ' + log.moves.slice(-12)); };
  const twice = (b) => {
    check(!b.disabled && !b.hidden, 'Knopf gesperrt');
    b.click();
    const before = [spiel().phase, localStorage.getItem('tugendspiel.v1')];
    b.click();
    check(before[0] === spiel().phase && before[1] === localStorage.getItem('tugendspiel.v1'), 'Doppeltipp');
  };
  const { g } = spiel(), s = g.setup, n = g.players.length;
  for (let step = 0; step < 150000; step++) {
    const { phase, reading, preview, pos, draw } = spiel();
    const p = g.players[g.turn], roll = $('btn-roll');
    tick(800);
    if (phase === 'rolling') {
      if (!$('reader').hidden) {
        check(!s.read && !p.cpu && s.mode === 'vokal', 'Automatisch lesen');
        if (g.result.ok) {
          check(document.querySelectorAll('.r-letter.sol').length === reading.slots.length + 1, 'Markierung');
          log.phases.auto = (log.phases.auto || 0) + 1;
        }
      }
      if (!log.rolling) {
        if (g.rerolled) {
          check(s.reroll && !log.extra && g.turn === (log.count - 1) % n, 'Nachwurf');
          log.extra = true;
        } else {
          check(g.turn === log.count % n, 'Reihenfolge');
          check(p.cpu || log.clicked || (n === 1 && log.auto && spiel().blankRun > 0), 'Mensch übergangen');
          log.count++;
          log.extra = false;
        }
        log.clicked = false;
        log.rolling = true;
        log.needWatch = p.cpu && watch && g.players.some((x) => !x.cpu);
        log.moves.push(g.turn + (g.rerolled ? '+' : ''));
        g.players.forEach((x, i) => check(x.throws === Math.ceil((log.count - i) / n), 'Wurfzahl'));
      }
      if (!reloads.includes('rolling')) return { log, reload: 'rolling' };
      if (s.mode === 'rad') tick(3000);
      draw();
      tick();
      continue;
    }
    log.rolling = false;
    check((phase === 'watch') === !!log.needWatch, 'Computerpause');
    log.phases[phase] = (log.phases[phase] || 0) + 1;
    if (phase === 'cpu') {
      if (!p.cpu && !g.result) {
        check(n === 1 && log.auto && spiel().blankRun > 0, 'Automatischer Wurf');
        log.phases.solo = (log.phases.solo || 0) + 1;
      }
      tick();
      continue;
    }
    if (phase === 'over') {
      check(g.over && g.counted && $('over').open, 'Enddialog');
      check(!g.owner.includes(-1) || (s.end === 'sext' && log.count === n * s.rounds)
        || (s.end === 'target' && p.owned.length >= s.target), 'Spielende');
      return { log };
    }
    if (phase === 'read') {
      for (const l of reading.letters) if (!l.b.classList.contains('used')) l.b.click();
      check(!$('r-read').disabled === g.result.readable, 'Lesbarkeit');
    }
    if (phase === 'decide' && !preview && log.count % 3) {
      draw();
      const c = $('fx').getBoundingClientRect(), r = pos();
      for (let j = 0; j < 2; j++) $('fx').dispatchEvent(new MouseEvent('click', { clientX: c.left + r.x, clientY: c.top + r.y }));
      check(spiel().preview && spiel().phase === 'decide', 'Vorschau');
      tick(800);
    }
    const last = s.end === 'sext' && log.count === n * s.rounds;
    const pause = phase === 'watch' && last ? 'watchEnd' : phase;
    if (!reloads.includes(pause) && phase !== 'roll') return { log, reload: pause };
    if (phase === 'watch') {
      check(roll.textContent === spiel().next, 'Weiter fehlt');
      check($('roll-hint').textContent.includes(p.name), 'Name fehlt');
      log.needWatch = false;
    } else check(!p.cpu, 'Computer wartet');
    if (phase === 'roll') log.clicked = true;
    if (phase === 'quiz') {
      const asked = p.quiz?.asked || 0;
      twice($('c-quiz').querySelector('button'));
      check(p.quiz.asked === asked + 1, 'Quiz doppelt gezählt');
      if (s.talk && !reloads.includes('answered')) return { log, reload: 'answered' };
    }
    else if (phase === 'read') twice($(g.result.readable ? 'r-read' : 'r-pass'));
    else if (phase === 'solution') twice($('r-read'));
    else if (phase === 'decide' && s.mode === 'rad' && !(log.count % 3)) twice($('btn-skip'));
    else twice(roll);
  }
  throw Error('Partie zu lang');
}

try {
  const page = await browser.newPage();
  await init(page);
  await page.evaluate(() => {
    document.getElementById('btn-menu').click();
    document.getElementById('watch-toggle').click();
  });
  assert.equal(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).settings.watch, key), true);
  const reloads = [], phases = {};
  let games = 0;
  for (const variant of ['summe', 'augen', 'vokal', 'lesen', 'rad']) {
    for (const [i, seats] of ['H', 'HC', 'HCC', 'HCCC', 'HH', 'HHCC', 'CCC', 'HC', 'HC', 'H'].entries()) {
      const mode = variant === 'lesen' ? 'vokal' : variant;
      const players = [...seats].map((x, k) => ({ name: x + k, cpu: x === 'C' }));
      const setup = { mode, players, read: variant === 'lesen', rounds: i >= 8 ? 24 : 6, target: 3,
        end: i === 7 ? 'all' : [2, 4].includes(i) ? 'target' : 'sext',
        scoring: i % 3 ? 'points' : 'count', unions: i % 4 === 1 ? 'cardoso' : 'all21',
        wreaths: !!(i % 2), reroll: i !== 2 && i !== 5 && i < 8, learn: i % 3 !== 2, talk: i % 4 !== 2 };
      const settings = { sound: false, fast: !!(i % 2), blanks: i !== 4 && i !== 3, watch: i !== 2 && i !== 7 && i !== 8,
        dice3d: [1, 4, 5].includes(i), lang: ['de', 'en', 'la'][i % 3] };
      console.log(variant, seats, setup.end);
      await page.evaluate((k, s) => localStorage.setItem(k, JSON.stringify(s)), key, { seenRules: true, settings, setup });
      await page.reload();
      assert.equal(await page.evaluate(() => spiel().dice3d), settings.dice3d);
      assert.equal(await page.evaluate(() => document.documentElement.lang), settings.lang);
      let log = { moves: [], count: 0, phases, auto: settings.blanks };
      for (;;) {
        assert.deepEqual(errors, []);
        const result = await page.evaluate(play, log, reloads, settings.watch);
        log = result.log;
        Object.assign(phases, log.phases);
        if (!result.reload) break;
        const snapshot = () => page.evaluate(() => JSON.stringify([spiel().phase, spiel().g, spiel().preview,
          spiel().phase === 'quiz' && document.querySelector('#c-quiz').textContent,
          ['read', 'solution'].includes(spiel().phase) && document.querySelector('#r-word').innerHTML]));
        const before = await snapshot();
        await page.reload();
        assert.deepEqual(errors, []);
        if (result.reload === 'answered') assert.equal(await page.evaluate(() => spiel().phase), 'talk');
        if (['rolling', 'answered'].includes(result.reload)) {
          const g = await page.evaluate(() => spiel().g);
          assert.deepEqual(g.players, JSON.parse(before)[1].players);
        } else assert.equal(await snapshot(), before, result.reload);
        reloads.push(result.reload);
      }
      console.log(++games, log.count, 'Züge', log.moves.join(' '));
    }
  }
  assert.deepEqual(errors, []);
  assert.ok(phases.auto > 0);
  await page.evaluate(checkLetters);
  await readerLayout(page);
  assert.deepEqual(errors, []);
  assert.ok(phases.solo > 0);
  assert.deepEqual(reloads.sort(), ['answered', 'decide', 'quiz', 'read', 'rolling', 'solution', 'talk', 'watch', 'watchEnd']);
  console.log(games, 'Partien', phases, 'Neu geladen', reloads);
} finally { await browser.close(); }

// Der längste Wurf füllt alle vier Buchstabengruppen.
async function readerLayout(page) {
  for (const [name, width, height] of [['iphone', 390, 844], ['ipad-hoch', 820, 1180], ['ipad-quer', 1180, 820], ['desktop', 1440, 900]]) {
    await page.setViewport({ width, height });
    for (const dice3d of [false, true]) {
      const game = newGame({ mode: 'vokal', read: true });
      game.v = 2;
      throwDice(game, () => 0.99);
      const shown = { k: 0, roll: game.roll, result: game.result, revealed: true };
      await page.evaluate((k, s) => localStorage.setItem(k, JSON.stringify(s)), key,
        { seenRules: true, settings: { lang: 'de', dice3d, sound: false }, setup: game.setup, game, shown, phase: 'read' });
      await page.reload();
      await page.evaluate(() => {
        const panel = document.querySelector('#reader'), box = panel.getBoundingClientRect();
        const stage = document.querySelector('#stage').getBoundingClientRect();
        const menu = document.querySelector('#btn-menu').getBoundingClientRect();
        if (box.top < menu.bottom || panel.scrollHeight > panel.clientHeight || panel.scrollWidth > panel.clientWidth ||
            Math.abs(box.top + box.bottom - stage.top - stage.bottom) > 2 ||
            Math.abs(box.left + box.right - stage.left - stage.right) > 2) throw Error('Lesefeld verschoben');
        for (const b of panel.querySelectorAll('button')) {
          const r = b.getBoundingClientRect();
          if (document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== b) throw Error('Knopf verdeckt');
        }
      });
      const file = 'lesen-' + name + (dice3d ? '-3d' : '-2d') + '.png';
      try {
        await page.screenshot({ path: (process.env.LESEBILDER || '/tmp') + '/' + file });
      } catch (e) {
        if (process.env.LESEBILDER || !['EPERM', 'EACCES'].includes(e.code)) throw e;
        console.warn('/tmp gesperrt, Bild unter docs/' + file);
        await page.screenshot({ path: 'docs/' + file });
      }
    }
  }
}

// Alle belegbaren Buchstaben antippen, auch bei unlesbaren Würfen.
function checkLetters() {
  const { state, newGame, throwDice, startReading, showSolution, begin } = window.leseprobe;
  for (let i = 0; i < 864; i++) {
    const g = state.game = newGame({ mode: 'vokal', read: true });
    const values = [i % 6, Math.floor(i / 6) % 6, Math.floor(i / 36) % 6].map((x) => (x + 0.5) / 6);
    values.push(Math.floor(i / 216) / 4);
    const result = throwDice(g, () => values.shift() || 0);
    if (!result.pending) continue; // Karitas
    state.shown = { k: 0, roll: g.roll, result, revealed: true };
    begin();
    startReading();
    const { letters, word, slots } = spiel().reading;
    for (const l of letters) l.b.click();
    if (document.getElementById('r-read').disabled === result.readable) throw Error(word + ' / ' + i);
    showSolution();
    const marked = letters.filter((l) => l.b.classList.contains('sol'));
    if ((marked.length === slots.length + 1) !== result.readable) throw Error('Lösung ' + word);
  }
}
