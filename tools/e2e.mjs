// Aufruf: node tools/e2e.mjs [--langtest] (Chrome ggf. über CHROME wählen)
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
  tally, ranking, scores: state.scores, next: t('next'),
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
    let now = 0, id = 0, seed = Number(sessionStorage.seed || 12345);
    window.addEventListener('unhandledrejection', (e) => console.error(String(e.reason)));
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

async function play(log, reloads, watch) {
  const $ = (id) => document.getElementById(id);
  const check = (ok, msg) => { if (!ok) throw Error(msg + ' / ' + spiel().phase + ' / ' + log.moves.slice(-12)); };
  const zufall = () => (log.seed = log.seed * 48271 % 2147483647) / 2147483647;
  const plus = (k) => log.phases[k] = (log.phases[k] || 0) + 1;
  const close = (id, value = '') => new Promise((resolve) => {
    $(id).addEventListener('close', resolve, { once: true });
    $(id).close(value);
  });
  const twice = (b) => {
    check(!b.disabled && !b.hidden, 'Knopf gesperrt');
    b.click();
    const before = [spiel().phase, localStorage.getItem('tugendspiel.v1')];
    tick(1 + Math.floor(zufall() * 299));
    b.click();
    check(before[0] === spiel().phase && before[1] === localStorage.getItem('tugendspiel.v1'), 'Doppeltipp');
  };
  const { g } = spiel(), s = g.setup, n = g.players.length;
  let start = Date.now();
  for (let step = 0; step < 150000; step++) {
    const { phase, reading, preview, pos, draw } = spiel();
    const p = g.players[g.turn], roll = $('btn-roll');
    tick(800);
    if (log.turn !== log.count) { log.turn = log.count; log.steps = 0; start = Date.now(); }
    check(++log.steps < 100 && Date.now() - start < 30000, 'Zeitlimit pro Zug');
    const { tally, ranking, scores } = spiel();
    const owner = Array(56).fill(-1);
    g.players.forEach((x, i) => {
      for (const v of x.owned) { check(owner[v] === -1, 'Doppelbesitz'); owner[v] = i; }
      const val = $('players').children[i].querySelector('.val');
      check(parseInt(val.textContent) === tally(x.owned, s).value, 'Wertung');
    });
    check(owner.join() === g.owner.join(), 'Besitz');
    check(Object.values(scores).flat().length === +(phase === 'over' && n === 1), 'Bestenliste');
    if (phase === 'rolling' && !g.over && log.restart && log.count >= 1) {
      $('btn-new').click();
      await close('confirm', 'ok');
      await close('setup', 'start');
      plus('neustart');
      return { log: { seed: log.seed, phases: log.phases, auto: log.auto, moves: [], count: 0 }, again: true };
    }
    if (phase === 'cpu' && p.cpu && !g.over && zufall() < 0.13) {
      const id = ['menu', 'rules', 'lexicon', 'player'][Math.floor(zufall() * 4)];
      if (id === 'player') $('players').firstChild.click();
      else {
        $('btn-menu').click();
        if (id !== 'menu') await close('menu', id);
      }
      check($(id).open, id);
      tick();
      check(spiel().phase === phase, 'Dialog hält nicht an');
      await close(id);
      plus(id);
    }
    if (['roll', 'quiz', 'read', 'solution', 'watch'].includes(phase) && log.count && (!log.phases['lang-' + phase] || zufall() < 0.025)) {
      const old = document.documentElement.lang;
      const question = $('c-quiz').textContent;
      $('btn-menu').click();
      document.querySelector('#lang-seg button:not(.on)').click();
      await close('menu');
      check(old !== document.documentElement.lang, 'Sprachwechsel');
      if (phase === 'quiz') check(question !== $('c-quiz').textContent, 'Quizsprache');
      plus('lang-' + phase);
      plus('sprache');
      tick(800);
    }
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
      if (!reloads.includes('rolling') || zufall() < 0.006) return { log, reload: 'rolling' };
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
      ranking(g).forEach((r, i) => {
        const row = $('over-list').children[i];
        check(row.querySelector('.nm').textContent === r.name && row.classList.contains('win') === (n > 1 && r.top)
          && +row.querySelector('.val').textContent === r.value, 'Sieger');
      });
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
    if (!reloads.includes(pause) || zufall() < 0.012) return { log, reload: pause };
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
  await Promise.all(['summe', 'augen', 'vokal', 'lesen', 'rad'].map(async (variant) => {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await init(page);
    const local = {}, loaded = [];
    let turns = 0, extras = 0;
    const langtest = process.argv.includes('--langtest');
    for (let i = 0; i < (langtest ? 108 : 18); i++) {
      const seats = ['H', 'HC', 'HCC', 'HCCC', 'HH', 'HHCC'][i % 6];
      const seed = 740001 + ['summe', 'augen', 'vokal', 'lesen', 'rad'].indexOf(variant) * 1000 + i;
      let z = seed;
      const rand = () => (z = z * 48271 % 2147483647) / 2147483647;
      const bit = () => rand() < 0.5;
      rand(); // Benachbarte Saaten vor der ersten Optionswahl mischen.
      const mode = variant === 'lesen' ? 'vokal' : variant;
      const players = [...seats].map((x, k) => ({ name: x + k, cpu: x === 'C' }));
      const setup = { mode, players, read: variant === 'lesen', rounds: seats === 'H' ? 16 : 4, target: 3,
        end: seats === 'H' ? 'sext' : (langtest ? i >= 97 && i <= 101 : i === 13) ? 'all' : Math.floor(i / 6) % 2 ? 'target' : 'sext',
        scoring: Math.floor(i / 6) % 3 ? 'points' : 'count', unions: Math.floor(i / 6) % 3 === 1 ? 'cardoso' : 'all21',
        wreaths: bit(), reroll: bit(), learn: bit(), talk: bit() };
      const settings = { sound: false, fast: bit(), blanks: bit(), watch: bit(), dice3d: bit(), lang: ['de', 'en', 'la'][Math.floor(rand() * 3)] };
      // Im kurzen Lauf mindestens einen Solo-Leerwurf ohne Nachwurf abdecken.
      if (!langtest && seed === 740001) settings.blanks = true;
      console.log(variant, seats, setup.end, seed);
      await page.evaluate((x) => { sessionStorage.seed = x; }, seed);
      await page.evaluate((k, s) => localStorage.setItem(k, JSON.stringify(s)), key, { seenRules: true, settings, setup });
      await page.reload();
      assert.equal(await page.evaluate(() => spiel().dice3d), settings.dice3d);
      assert.equal(await page.evaluate(() => document.documentElement.lang), settings.lang);
      let log = { seed: z, restart: bit() && bit(), moves: [], count: 0, phases: local, auto: settings.blanks };
      for (;;) {
        assert.deepEqual(errors, []);
        const result = await page.evaluate(play, log, loaded, settings.watch)
          .catch((e) => { throw Error('Saat ' + seed + ': ' + e.message); });
        log = result.log;
        Object.assign(local, log.phases);
        if (result.again) continue;
        if (!result.reload) break;
        const snapshot = () => page.evaluate(() => JSON.stringify([spiel().phase, spiel().g, spiel().preview,
          spiel().phase === 'quiz' && document.querySelector('#c-quiz').textContent,
          ['read', 'solution'].includes(spiel().phase) && document.querySelector('#r-word').innerHTML]));
        const before = await snapshot();
        await page.evaluate((x) => { sessionStorage.seed = x; }, log.seed);
        await page.reload();
        assert.deepEqual(errors, []);
        if (result.reload === 'answered') assert.equal(await page.evaluate(() => spiel().phase), 'talk');
        if (['rolling', 'answered'].includes(result.reload)) {
          const g = await page.evaluate(() => spiel().g);
          assert.deepEqual(g.players, JSON.parse(before)[1].players);
        } else assert.equal(await snapshot(), before, result.reload);
        if (!loaded.includes(result.reload)) loaded.push(result.reload);
        log.phases.laden = (log.phases.laden || 0) + 1;
      }
      turns += log.count;
      extras += log.moves.length - log.count;
      console.log(++games, variant, log.count, log.moves.length - log.count, seed);
    }
    console.log(variant, turns, 'Züge,', extras, 'Nachwürfe');
    for (const p of loaded) if (!reloads.includes(p)) reloads.push(p);
    for (const [k, v] of Object.entries(local)) phases[k] = (phases[k] || 0) + v;
    await context.close();
  }));
  assert.deepEqual(errors, []);
  assert.ok(phases.auto > 0);
  await page.evaluate(checkLetters);
  await readerLayout(page);
  assert.deepEqual(errors, []);
  assert.ok(phases.solo > 0);
  assert.deepEqual(reloads.sort(), ['answered', 'decide', 'quiz', 'read', 'roll', 'rolling', 'solution', 'talk', 'watch', 'watchEnd']);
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
