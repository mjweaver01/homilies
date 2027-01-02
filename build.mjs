// Builds the reading site from the homilies in digi-twin. Nothing here names a homily.
//   node build.mjs                 → dist/
//   PUBLISHED=homilies.json node build.mjs → the same, with each homily's glass as in that file
//   node build.mjs --single a.html → one file holding every page, for a private preview
// HOMILIES_DIR says where the markdown files are; without it, a digi-twin folder here or beside this one.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAME, arrange, esc, longDate, pages, parse } from './app/render.js';
import { homiliesFolder } from './folder.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(readFileSync(join(here, 'site.json'), 'utf8'));
const folder = homiliesFolder();
const single = process.argv.includes('--single') && process.argv[process.argv.indexOf('--single') + 1];

// The pictures homilies already have online, so that one written in between never changes them.
let published = [];
try { published = JSON.parse(readFileSync(process.env.PUBLISHED, 'utf8')).homilies; } catch { /* none: each is given anew */ }
const kept = new Map(published.map(({ stem, picture, cut }) => [stem, { picture, cut }]));

const drafts = {}, found = [];
for (const file of readdirSync(folder).filter((n) => NAME.test(n))) {
  const bytes = readFileSync(join(folder, file)), stem = file.slice(0, -3);
  const sha = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'); // git's own name for this version
  const h = parse(stem, bytes.toString('utf8'));
  const icon = h?.icon || site.icons?.[stem]; // chosen by hand: in the file itself, or in site.json
  if (h) found.push({ ...h, sha, ...kept.get(stem), ...(icon && { icon }) });
  else drafts[stem] = sha;
}
const homilies = arrange(found);
if (!homilies.length) throw new Error(`No homilies found in ${folder}`);

/* ---------- addresses: folders on the site, #names in the one-file preview ---------- */

const linksFrom = (up) => pages(homilies, {
  site,
  link: (h) => (single ? `#${h.slug.replace('/', '-')}` : `${up}${h.slug}/`),
  home: single ? '#all' : up || './',
});

/* ---------- write ---------- */

let css = readFileSync(join(here, 'style.css'), 'utf8');
const icon = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100"><circle r="50" fill="#241737"/><path d="M-6-36H6V-13H25V-1H6V36H-6V-1H-25V-13H-6Z" fill="#ffdf8a"/></svg>')}`;
const root = new URL(site.url).pathname; // "/homilies/"

// The window lights when the site is opened or loaded again. Coming back to it from a homily, it is still lit.
const been = `<script>{const how=performance.getEntriesByType('navigation')[0]?.type;if(how==='back_forward'||how==='navigate'&&document.referrer.startsWith(location.origin+'${root}'))document.documentElement.classList.add('been')}</script>`;

const shell = ({ title, about, path, up, inside }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(about)}">
${path === undefined ? '<meta name="robots" content="noindex">' : `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:type" content="${path ? 'article' : 'website'}">
<link rel="canonical" href="${site.url}${path}"><meta property="og:url" content="${site.url}${path}">`}
<meta name="theme-color" content="#241737"><link rel="icon" href="${icon}">
<link rel="preload" href="${up}fonts/alegreya-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${up}fonts/im-fell-french-canon-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}style.css"><script type="module" src="${up}app/live.js"></script>${path === '' ? been : ''}</head>
<body>${inside}</body></html>
`;

if (single) {
  const { listPage, homilyPage } = linksFrom('');
  css = css.replace(/url\((fonts\/[^)]+)\)/g, (_, p) => `url(data:font/woff2;base64,${readFileSync(join(here, p)).toString('base64')})`);
  const dark = css.match(/prefers-color-scheme:dark\)\{:root\{([\s\S]*?)\}\}/)[1], light = css.match(/\n:root\{([\s\S]*?)\n\}/)[1];
  css += `\n:root[data-theme=light]{${light}}\n:root[data-theme=dark]{${dark}}`; // the preview's own light and dark switch
  const views = [`<div class="view" id="all">${listPage()}</div>`,
    ...homilies.map((h) => `<div class="view" id="${h.slug.replace('/', '-')}" hidden>${homilyPage(h)}</div>`)];
  writeFileSync(single, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Homilies reading site</title>
<meta name="claude:search" content="A reading site for a collection of Christian homilies. A stained glass rose window with one pane for each homily opens the page, above a list grouped by season of the church year; each homily has its own long-form reading page with scripture and sources. Also a sermon library or devotional reader.">
<style>${css}</style></head><body>${views.join('\n')}
<script>{const views=[...document.querySelectorAll('.view')];const show=()=>{const id=location.hash.slice(1)||'all';const on=views.find(v=>v.id===id)||views[0];for(const v of views)v.hidden=v!==on;scrollTo(0,0)};addEventListener('hashchange',show);show()}</script></body></html>
`);
  console.log(`Preview of ${homilies.length} homilies in ${single}`);
} else {
  const dist = join(here, 'dist');
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  for (const part of ['fonts', 'app', 'style.css']) cpSync(join(here, part), join(dist, part), { recursive: true });

  const about = `${homilies.length} homilies, from ${longDate(homilies[0].date)} to ${longDate(homilies.at(-1).date)}.`;
  writeFileSync(join(dist, 'index.html'), shell({ title: site.title, about, path: '', up: '', inside: linksFrom('').listPage() }));

  const { homilyPage } = linksFrom('../../');
  for (const h of homilies) {
    mkdirSync(join(dist, h.slug), { recursive: true });
    const inside = homilyPage(h);
    writeFileSync(join(dist, h.slug, 'index.html'), shell({ title: h.title, about: h.about, path: `${h.slug}/`, up: '../../', inside }));
  }

  // GitHub Pages shows this for any address it doesn't have, at any depth, so its links start at the root.
  writeFileSync(join(dist, '404.html'), shell({ title: 'Page not found', about: 'This page is not here.', up: root,
    inside: `<div class="page lost"><header class="top"><div class="in"><h1><span class="t">This page is not here</span></h1><p class="when"><a href="${root}">See all the homilies</a></p></div></header>
<script>/* maybe a homily newer than this build: live.js goes to look */{const t=document.querySelector('.t'),sorry=t.textContent;if(/^\\d{4}\\/[^/]+\\/?$/.test(location.pathname.slice(${root.length}))){t.dataset.sorry=sorry;t.textContent='Looking for this homily';setTimeout(()=>{if(t.isConnected)t.textContent=sorry},15e3)}}</script></div>` }));

  // What was built, so that a page can tell what has changed in digi-twin since, and the hourly run
  // can tell whether there is anything to publish.
  const list = homilies.map(({ body, about: _, slug, ...h }) => h);
  writeFileSync(join(dist, 'homilies.json'), JSON.stringify({ site, code: process.env.GITHUB_SHA, drafts, homilies: list }));
  console.log(`Built ${homilies.length} homilies from ${folder}`);
}
