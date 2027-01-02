// Turns the homilies into pages. The build uses it for every file, and the browser uses the same
// code for a homily that reached digi-twin after the site was last built.
import { illuminate } from './initial.js';
import { Marked } from './marked.js';
import { dress } from './pictures.js';
import { scene } from './scene.js';
import { season, names } from './season.js';
import { icon, roseWindow } from './window.js';

export const NAME = /^\d{4}-\d{2}-\d{2}.*\.md$/;
export const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
export const longDate = (d) => { const [y, m, n] = d.split('-').map(Number); return `${MONTHS[m - 1]} ${n}, ${y}`; };

/* ---------- read a homily: null for a draft ---------- */

export function parse(stem, text) {
  text = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const meta = {};
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) {
    for (const line of fm[1].split('\n')) {
      const m = line.match(/^([\w-]+):\s*(.*?)\s*$/);
      if (m) meta[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2');
    }
    text = text.slice(fm[0].length);
  }
  const date = (stem.match(/^\d{4}-\d{2}-\d{2}/) || [])[0];
  if (!date || Number.isNaN(Date.parse(date)) || meta.status === 'draft') return null;
  let title = stem.slice(11).replace(/-/g, ' ');
  const h1 = text.match(/^\s*# +(.+?)\s*\n/);
  if (h1) { title = h1[1]; text = text.slice(h1[0].length); }
  const cut = title.search(/: /);
  return {
    stem, date, season: season(date), title,
    main: cut > 0 ? title.slice(0, cut) : title, sub: cut > 0 ? title.slice(cut + 2) : '',
    minutes: Math.max(1, Math.round(text.split(/\s+/).length / 220)), body: text, ...(meta.icon && { icon: meta.icon }),
  };
}

// Oldest first, each with its picture and its address. Two with one name in one year: the later one keeps its whole date.
export function arrange(list) {
  const taken = new Set();
  return dress([...list].sort((a, b) => (a.stem < b.stem ? -1 : 1))).map((h) => {
    let slug = `${h.date.slice(0, 4)}/${h.stem.slice(11) || h.stem}`;
    if (taken.has(slug)) slug = `${h.date.slice(0, 4)}/${h.stem.slice(5)}`;
    taken.add(slug);
    return { ...h, slug };
  });
}

/* ---------- the pages: link and home say how addresses are written ---------- */

export function pages(homilies, { site, link, home }) {
  const byStem = new Map(homilies.map((h) => [h.stem, h]));

  const marked = new Marked({
    gfm: true,
    extensions: [{ // Obsidian links: [[file]] or [[file|words]]
      name: 'wikilink', level: 'inline',
      start: (s) => s.indexOf('[['),
      tokenizer(s) {
        const m = s.match(/^\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/);
        return m && { type: 'wikilink', raw: m[0], stem: m[1].trim().split('/').pop(), words: m[2] };
      },
      renderer(t) {
        const to = byStem.get(t.stem);
        return to ? `<a href="${link(to)}">${esc(t.words || to.title)}</a>` : esc(t.words || t.stem);
      },
    }],
  });

  const HEBREW = /[\u0590-\u05FF]+(?:\s+[\u0590-\u05FF]+)*/g;
  const polish = (html) => html.replace(/>[^<]+/g, (t) => t.replace(HEBREW, '<span lang="he" dir="rtl">$&</span>'));
  const render = (tokens, links) => polish(marked.parser(Object.assign(tokens, { links })));

  function words(h) {
    const tokens = marked.lexer(h.body), { links } = tokens;
    let end = tokens.length;
    for (let i = tokens.length - 1; i >= 0; i--) { // the notes start at the last rule
      if (tokens[i].type !== 'hr') continue;
      if (tokens.slice(i).some((t) => /^\*\*Scripture|^\*Source:/.test(t.raw))) end = i;
      break;
    }
    const body = tokens.slice(0, end), notes = tokens.slice(end + 1);
    const first = body.find((t) => t.type !== 'space');
    let epigraph = '';
    if (first?.type === 'paragraph' && /^\*[^*]+\*(\s*(—|\().{1,80})?$/s.test(first.raw.trim())) {
      epigraph = render([body.splice(body.indexOf(first), 1)[0]], links).replace('<p>', '<p class="epigraph">')
        .replace(/((?:—|\()[^<]{1,28})<\/p>/, '<span class="ref">$1</span></p>');
    }
    const source = render(notes, links).replace('<p><em>Source:', '<p class="source"><em>Source:')
      .replace(/<p>(<strong>Related)/, '<p class="related">$1');
    const plain = body.find((t) => t.type === 'paragraph');
    h.about = (plain ? marked.parser([plain]).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : h.title);
    if (h.about.length > 200) h.about = `${h.about.slice(0, 200).replace(/\s+\S*$/, '')} …`;
    const opens = body.indexOf(plain), rest = opens + 1, turn = middle(body, rest); // its first paragraph opens with a decorated letter
    const start = opens < 0 ? '' : render(body.slice(0, opens), links) + illuminate(h, render([plain], links));
    return { epigraph, body: `${start}${render(body.slice(rest, turn), links)}${scene(h)}\n${render(body.slice(turn), links)}`, source };
  }

  // Where its window stands: before the heading nearest the middle of the homily, or between two paragraphs there.
  function middle(body, from) {
    const size = body.map((t) => t.raw.length), whole = size.reduce((a, b) => a + b, 0);
    let past = 0;
    const spots = body.map((t, i) => { const at = past / whole; past += size[i]; return [i, Math.abs(at - 0.45) - (t.type === 'heading' ? 0.2 : t.type === 'paragraph' ? 0 : -1)]; });
    return spots.filter(([i]) => i > from).sort((a, b) => a[1] - b[1])[0]?.[0] ?? body.length;
  }

  const heading = (h) => `<span class="t">${esc(h.main)}${h.sub ? `<span class="colon">: </span></span><span class="s">${esc(h.sub)}</span>` : '</span>'}`;

  function listPage() {
    const groups = [];
    for (const h of [...homilies].reverse()) {
      const y = Number(h.date.slice(0, 4));
      const key = `${h.season}${h.season === 'christmas' && h.date.slice(5, 7) === '01' ? y - 1 : y}`;
      if (groups.at(-1)?.key !== key) groups.push({ key, season: h.season, items: [] });
      groups.at(-1).items.push(h);
    }
    const span = (items) => {
      const m = [...new Set(items.map((h) => h.date.slice(0, 7)))].reverse()
        .map((d) => [MONTHS[d.slice(5) - 1], d.slice(0, 4)]);
      const [a, b] = [m[0], m.at(-1)];
      if (m.length === 1) return a.join(' ');
      return a[1] === b[1] ? `${a[0]} to ${b[0]} ${b[1]}` : `${a.join(' ')} to ${b.join(' ')}`;
    };
    const newest = homilies.at(-1);
    return `<header class="hero"><div class="in"><div class="say"><h1>${esc(site.title)}</h1>
<p class="new"><span>Newest</span><a href="${link(newest)}">${esc(newest.main)}</a></p></div>
<figure>${roseWindow(homilies, { href: link })}<figcaption>${homilies.length} homilies, a pane for each, in the color of its season</figcaption></figure></div></header>
<main class="list">${groups.map((g) => `<section class="${g.season}" data-key="${g.key}"><header><h2>${names[g.season]}</h2><p>${span(g.items)}</p></header>
  <ol>${g.items.map((h) => `<li><a href="${link(h)}">${icon(h)}${heading(h)}<small><time datetime="${h.date}">${longDate(h.date).replace(/, \d+$/, '')}</time> · ${h.minutes} min</small></a></li>`).join('\n')}</ol></section>`).join('\n')}</main>`;
  }

  function steps(h) {
    const i = homilies.indexOf(h), [prev, next] = [homilies[i - 1], homilies[i + 1]];
    const step = (to, word, cls) => (to ? `<a class="${cls}" href="${link(to)}">${icon(to)}<small>${word}</small><span>${esc(to.main)}</span></a>` : '');
    return `<nav class="steps" aria-label="More homilies">${step(next, 'Next', 'next')}${step(prev, 'Before this', 'prev')}</nav>`;
  }

  function homilyPage(h) {
    const { epigraph, body, source } = words(h);
    const more = site.companions?.[h.stem];
    return `<div class="page ${h.season}" data-stem="${h.stem}"><div class="bar" aria-hidden="true"></div><header class="top"><div class="blown" aria-hidden="true">${icon(h, true)}</div><div class="in"><a class="back" href="${home}">${roseWindow(homilies, { only: h.stem })}<span>All homilies</span></a>
<div class="title"><div class="own">${icon(h)}</div>
<!--words--><h1>${heading(h)}</h1><!--/words-->
<p class="when">${names[h.season]} · <time datetime="${h.date}">${longDate(h.date)}</time> · ${h.minutes} min</p></div></div></header>
<main><article><!--words-->${epigraph}${body}<!--/words--></article>
${more ? `<p class="more"><a href="${esc(more.url)}">${esc(more.text)}</a></p>` : ''}
${source ? `<footer class="notes"><!--words-->${source}<!--/words--></footer>` : ''}</main>
${steps(h)}</div>`;
  }

  return { listPage, homilyPage, steps };
}
