// node --test test/scene.test.mjs: a window for every picture, in every season, for homilies that are not written yet.
import assert from 'node:assert/strict';
import test from 'node:test';
import { pictures } from '../app/pictures.js';
import { arrange, pages, parse } from '../app/render.js';
import { scene } from '../app/scene.js';
import { names } from '../app/season.js';

const h = (more) => ({ stem: '2027-03-07-a-test', season: 'lent', picture: 'cup', cut: 0, body: 'Bread and a door. '.repeat(60), ...more });

test('every picture gets a window, and none has a broken number in it', () => {
  for (const picture of Object.keys(pictures)) for (const season of Object.keys(names)) for (const cut of [0, 1]) {
    const s = scene(h({ stem: `2027-03-07-${picture}-${season}`, picture, season, cut }));
    assert.doesNotMatch(s, /NaN|undefined|Infinity/, `${picture} ${season}`);
    assert.ok(s.length < 80000, `${picture} ${season}: ${s.length}`);
    for (const [, id] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(s.includes(`id="${id}"`), `${picture}: ${id}`);
    assert.equal(new Set([...s.matchAll(/id="([^"]+)"/g)].map((m) => m[1])).size, [...s.matchAll(/id="/g)].length);
  }
});
test('the same homily gets the same window, another one gets another', () => {
  assert.equal(scene(h()), scene(h()));
  assert.notEqual(scene(h()), scene(h({ stem: '2027-03-08-a-test' })));
});
test('one window on a page, in the middle, before a heading where there is one', () => {
  const page = (body) => { const [x] = arrange([parse('2027-01-10-a-test', `# A Test\n\n${body}`)]); return pages([x], { site: {}, link: () => '#', home: './' }).homilyPage(x); };
  const para = 'Words and more words, and then some. '.repeat(12), flat = (html) => html.replace(/<figure class="scene[\s\S]*?<\/figure>/, '[window]').replace(/<svg[\s\S]*?<\/svg>/g, '');
  assert.match(flat(page(`${para}\n\n${para}\n\n## The turn\n\n${para}\n\n${para}`)), /\[window\]\s*<h2>The turn/);
  assert.equal(page(Array(6).fill(para).join('\n\n')).match(/class="scene"/g).length, 1);
  assert.match(flat(page('One line.')), /One line\.<\/p>\s*\[window\]/);
});
