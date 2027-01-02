// The pages as a browser would see them under /homilies/, with digi-twin changed after the build.
// Needs jsdom: npm install --no-save jsdom, then node test/live.test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { homiliesFolder } from '../folder.mjs';

const base = 'https://mjweaver01.github.io/homilies/';
const work = mkdtempSync(join(tmpdir(), 'homilies-'));
const make = (name, change, online = '') => { // a copy of the homilies, and the site built from it, after the one that is online
  const files = join(work, name), dist = join(work, `${name}-dist`);
  cpSync(homiliesFolder(), files, { recursive: true });
  change?.(files);
  execFileSync('node', ['build.mjs'], { env: { ...process.env, HOMILIES_DIR: files, PUBLISHED: online } });
  cpSync('dist', dist, { recursive: true });
  return { files, dist };
};
const draft = '---\ntype: homily\nstatus: draft\n---\n\n# Not Yet: A Draft\n\nHidden words.\n';
const fresh = '---\ntype: homily\nstatus: current\n---\n\n# The Lamp: A Test for Lent\n\n*"Thy word is a lamp unto my feet"* (Psalm 119:105)\n\nNew words & old < ones. See [[2026-04-03-good-friday]].\n\n## A Part\n\n- one\n- two\n\n---\n\n**Scripture & Sources:** Psalm 119:105.\n';

const before = make('before');
const after = make('after', (f) => {
  writeFileSync(join(f, '2027-02-14-the-lamp.md'), fresh);
  writeFileSync(join(f, '2027-02-20-not-yet.md'), draft);
  const g = join(f, '2026-04-03-good-friday.md');
  writeFileSync(g, readFileSync(g, 'utf8').replace('## Stay at the Cross', '## Stay at the Cross Tonight'));
  rmSync(join(f, '2026-01-04-truly-saved.md'));
  const w = join(f, '2026-06-20-the-beast-of-revelation.md');
  writeFileSync(w, readFileSync(w, 'utf8').replace('status: current', 'status: draft'));
}, join(before.dist, 'homilies.json'));

const sha = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const github = (files, calls) => async (url) => {
  calls.push(url);
  const reply = (ok, text) => ({ ok, status: ok ? 200 : 404, text: async () => text, json: async () => JSON.parse(text) });
  if (url.startsWith(base)) return reply(true, readFileSync(join(before.dist, url.slice(base.length)), 'utf8'));
  if (!files) throw new TypeError('Failed to fetch');
  if (url.startsWith('https://api.github.com/')) {
    return reply(true, JSON.stringify(readdirSync(files).map((name) => ({ name, type: 'file', sha: sha(readFileSync(join(files, name))) }))));
  }
  const p = join(files, decodeURIComponent(url.split('/').pop()));
  return existsSync(p) ? reply(true, readFileSync(p, 'utf8')) : reply(false, '');
};
const { start } = await import(join(before.dist, 'app/live.js'));

async function open(path, files, { lively } = {}) {
  const file = join(before.dist, path, 'index.html'), here = existsSync(file);
  const dom = new JSDOM(readFileSync(here ? file : join(before.dist, '404.html'), 'utf8'), { url: base + path, pretendToBeVisual: lively });
  if (lively) { // jsdom has no animations of its own: each one is over at once
    const { window } = dom, over = () => ({ finished: Promise.resolve({ cancel() {} }) });
    window.matchMedia = () => ({ matches: false });
    Object.defineProperty(window.document, 'hidden', { value: false });
    Object.assign(window.Element.prototype, { animate: over, getAnimations: () => [over()] });
    globalThis.requestAnimationFrame = window.requestAnimationFrame;
  }
  const { document } = dom.window, was = document.body.innerHTML, first = [...document.querySelectorAll('.glass>*, li, p')], calls = [];
  for (const el of document.querySelectorAll('link[rel=stylesheet],script[src]')) { // styles and code load at every depth
    const u = new URL(el.getAttribute('href') || el.getAttribute('src'), base + path).href;
    assert.ok(u.startsWith(base) && existsSync(join(before.dist, u.slice(base.length))), u);
  }
  const kept = {};
  await start({ document, address: base + path, base, fetch: github(files, calls), store: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } } });
  return { document, first, was, now: document.body.innerHTML, calls };
}
const norm = (doc, path) => { // links written out in full, so that both ways of writing them compare equal
  for (const a of doc.querySelectorAll('[href]')) a.setAttribute('href', new URL(a.getAttribute('href'), base + path).href);
  return doc.body.innerHTML.replace(/<!--.*?-->/g, '').replace(/>\s+</g, '><').trim(); // the spaces between lines of code don't show
};
const nextBuild = (path) => norm(new JSDOM(readFileSync(join(after.dist, path, 'index.html'), 'utf8')).window.document, path);
const paths = (dist) => ['', ...readdirSync(dist).filter((y) => /^\d{4}$/.test(y)).flatMap((y) => readdirSync(join(dist, y)).map((s) => `${y}/${s}/`))];

// Every homily has a picture of its own, and keeps it when others are written, before it or after it.
{
  const { arrange, parse } = await import(join(before.dist, 'app/render.js')), { pictures } = await import(join(before.dist, 'app/pictures.js')), { light } = await import(join(before.dist, 'app/glass.js')), { season } = await import(join(before.dist, 'app/season.js'));
  const today = JSON.parse(readFileSync(join(before.dist, 'homilies.json'), 'utf8')).homilies, looks = (h) => `${h.picture} ${h.cut}`;
  assert.equal(new Set(today.map(looks)).size, today.length);
  // A picture chosen in site.json is the one it gets.
  const { icons } = JSON.parse(readFileSync(new URL('../site.json', import.meta.url), 'utf8'));
  for (const h of today) if (icons[h.stem]) assert.equal(h.picture, icons[h.stem]);
  const more = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2025, 10, 1 + i * 11)).toISOString().slice(0, 10)).map((date, i) => ({ stem: `${date}-more-${i}`, date, season: season(date) }));
  const then = arrange([...more, ...today]);
  for (const h of today) assert.equal(looks(then.find((t) => t.stem === h.stem)), looks(h), h.stem);
  // The words choose, a word by hand comes before them, and a picture that comes back has its glass cut another way.
  const some = (title, more = '') => parse(`2027-07-0${n += 1}-new`, `---\ntype: homily\n${more}\n---\n# ${title}\n\nWords.\n`); let n = 0;
  const picked = arrange([some('The Mustard Seed'), some('The Good Shepherd: Psalm 23'), some('A Boat in the Storm'), some('Anything', 'icon: key'), some('Another Boat'), some('Nothing to Go By'), some('Odd', 'icon: constructor')]);
  assert.deepEqual(picked.slice(0, 5).map(looks), ['sprout 0', 'crook 0', 'boat 0', 'key 0', 'boat 1']);
  assert.ok(picked.every((h) => Object.hasOwn(pictures, h.picture)));
  // One that no other homily has comes first, if the words call for it, and not one chosen by hand for a later homily.
  const text = (title, words, more = '') => parse(`2027-08-${String(m += 1).padStart(2, '0')}-new`, `---\ntype: homily\n${more}\n---\n# ${title}\n\n${words}\n`); let m = 0;
  const calm = 'He slept in the boat. The boat filled, and the storm broke over the boat. A dove came down to it, and the dove stayed. ';
  const crossing = (last) => arrange([text('The Boat', calm), text('The Boat Again', calm), text('Later', 'Words.', last)]).map((h) => h.picture);
  assert.deepEqual(crossing('').slice(0, 2), ['boat', 'dove']);
  assert.deepEqual(crossing('icon: dove'), ['boat', 'boat', 'dove']);
  // Written one by one, with the site built in between, they get what they would all get at once.
  const crowd = Array.from({ length: 70 }, (_, i) => ({ ...text(['The Lamp', 'Peace', 'On the Sea', 'Bread', 'Words'][i % 5], calm.repeat(i % 3)), stem: `2028-01-01-new-${i + 100}`, date: '2028-01-01', season: 'christmas' }));
  let site = today;
  for (const h of crowd) site = arrange([...site, h]);
  assert.deepEqual(arrange([...today, ...crowd]).map(looks), site.map(looks));
  assert.deepEqual(site.slice(0, today.length).map(looks), today.map(looks));
  // Every picture draws, in every color of glass and every cut, with no number missing.
  for (const [name, p] of Object.entries(pictures)) for (const s of ['easter', 'ordinary']) for (const cut of [0, 1, 2, 3]) assert.doesNotMatch(light({ season: s, stem: name, cut }, p), /NaN|undefined|Infinity/, name);
}

// Nothing new: no page is touched, and only two small files are read.
for (const p of paths(before.dist)) {
  const { was, now, calls } = await open(p, before.files);
  assert.equal(now, was, p);
  assert.equal(calls.length, 2);
}
// digi-twin out of reach: every page stays as built.
for (const p of paths(before.dist)) { const { was, now } = await open(p, null); assert.equal(now, was, p); }

const last = JSON.parse(readFileSync(join(before.dist, 'homilies.json'), 'utf8')).homilies.at(-1).stem.replace(/^(\d{4})-\d\d-\d\d-(.*)/, '$1/$2/');
// digi-twin changed: the page now shows what the next build would have made.
const show = async (p) => norm((await open(p, after.files)).document, p);
for (const p of ['', '2027/the-lamp/', '2026/good-friday/', last]) {
  const [got, want] = [await show(p), nextBuild(p)];
  if (p === last) { // only the neighbours change; the small window waits for the next build
    assert.equal(got.match(/<nav class="steps"[\s\S]*/)[0], want.match(/<nav class="steps"[\s\S]*/)[0]);
    assert.match(got, /The Lamp/);
  } else assert.equal(got, want, p);
}
// The same with the motion on: it ends as the next build, and what was there is still the same element.
for (const p of ['', '2026/good-friday/']) {
  const { document, first } = await open(p, after.files, { lively: true }), kept = first.filter((el) => el.isConnected).length;
  assert.ok(kept >= first.length - 6, `${kept} of ${first.length} kept on ${p}`);
  assert.equal(norm(document, p), nextBuild(p), p);
}
// Pointing at any pane, a new one included, names its homily; pointing at a title lights its pane, and only that one.
{
  const { document } = await open('', after.files), { PointerEvent, MouseEvent } = document.defaultView;
  const over = (el) => el.dispatchEvent(new (PointerEvent || MouseEvent)('pointerover', { bubbles: true }));
  (await import(join(before.dist, 'app/label.js'))).label(document);
  const panes = [...document.querySelectorAll('.glass>a')], rows = [...document.querySelectorAll('.list li a')], tip = document.querySelector('.label');
  const to = (a) => new URL(a.getAttribute('href'), base).href;
  assert.equal(panes.length, rows.length);
  for (const row of rows) {
    const pane = panes.find((a) => to(a) === to(row));
    over(pane.firstElementChild);
    assert.ok(tip.classList.contains('on'));
    assert.equal(tip.querySelector('b').textContent + (row.querySelector('.s') ? ': ' : ''), row.querySelector('.t').textContent);
    over(row);
    assert.deepEqual([...document.querySelectorAll('.lit')], [pane]);
    assert.equal(row.querySelector('.glass-icon .picture').innerHTML, pane.querySelector('.picture').innerHTML); // the same picture in both places
  }
}
assert.doesNotMatch(await show(''), /Not Yet|Every Babylon|In No Wise/);
for (const p of ['2026/truly-saved/', '2026/the-beast-of-revelation/', '2027/not-yet/', '2026/never-was/', 'nothing/']) {
  const { document } = await open(p, after.files);
  assert.equal(document.querySelector('h1').textContent, 'This page is not here', p);
  assert.equal(new URL(document.querySelector('.lost a').getAttribute('href'), base + p).href, base);
}
assert.equal((await open('2027/the-lamp/', null)).document.querySelector('h1').textContent, 'This page is not here');
assert.equal((await open('2027/the-lamp/', after.files)).document.title, 'The Lamp: A Test for Lent');

rmSync(work, { recursive: true });
execFileSync('node', ['build.mjs']);
console.log(`All good: ${paths('dist').length} pages under /homilies/`);
