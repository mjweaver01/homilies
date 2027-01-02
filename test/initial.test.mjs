// node --test test/initial.test.mjs: where the decorated letter lands, whatever a homily opens with.
import assert from 'node:assert/strict';
import test from 'node:test';
import { arrange, pages, parse } from '../app/render.js';

const page = (body) => {
  const [h] = arrange([parse('2027-01-10-a-test', `# A Test\n\n${body}\n\nAnd so it goes on.\n`)]);
  const html = pages([h], { site: {}, link: () => '#', home: './' }).homilyPage(h);
  return html.slice(html.indexOf('<article>'), html.indexOf('</article>'));
};
const first = (html) => (html.match(/<p class="first[^"]*" style="[^"]*">(.*?)<\/p>/s) || [])[1];
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

test('the letter stays in the text', () => {
  assert.equal(first(page('They had watched Him.')), 'They had watched Him.');
  assert.equal(plain(first(page('"Love is a giving thing."'))), '"Love is a giving thing."');
  assert.equal(plain(first(page('*Thou* madest us.'))), 'Thou madest us.');
  assert.equal(first(page('40 days He fasted.')), '40 days He fasted.');
});
test('a mark right after the letter is kept out of the picture', () => {
  assert.equal(first(page("I'm tired, Lord.")), 'I<span>&#39;</span>m tired, Lord.');
  assert.equal(plain(first(page("I'm tired, Lord."))), "I'm tired, Lord.");
});
test('it skips the verse at the top, a heading, a list and a quotation', () => {
  for (const before of ['*"Teach us to pray."* — Luke 11:1', '## The road', '> Be still.', '- one\n- two']) {
    assert.equal(first(page(`${before}\n\nWe begin here.`)), 'We begin here.', before);
  }
});
test('only one letter on a page, and none where the alphabet has no letter for it', () => {
  assert.equal(page('One.\n\nTwo.\n\n## Three\n\nFour.').match(/class="first/g).length, 1);
  for (const body of ['\u05d9\u05d4\u05d5\u05d4 is the Name.', 'Élan.', '![a](b.png)']) assert.equal(first(page(body)), undefined, body);
});
test('the same homily always gets the same letter', () => assert.equal(page('Here.'), page('Here.')));
