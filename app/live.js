// Keeps an open page in step with digi-twin. It asks GitHub what is in the Homilies folder now; if
// anything is newer than this build, it reads that file and join.js brings it into the page, at the
// address the next build will give it. If GitHub can't be reached, the page stays as it was built.
const root = new URL('../', import.meta.url).href;

const glassOf = ({ picture, cut } = {}) => ({ picture, cut });

async function newest({ site, homilies }, { fetch, store }) { // file name → git's id for its contents
  const { repo, branch, folder } = site.source, key = 'homilies-now';
  const build = homilies.map((h) => h.sha).join(); // an answer from before this build may be older than it
  try {
    const kept = JSON.parse(store.getItem(key));
    if (kept.build === build && Date.now() - kept.at < 3e5) return kept.files;
  } catch { /* nothing kept */ }
  const reply = await fetch(`https://api.github.com/repos/${repo}/contents/${folder}?ref=${branch}`);
  if (!reply.ok) throw new Error(`GitHub answered ${reply.status}`);
  const files = Object.fromEntries((await reply.json()).filter((f) => f.type === 'file').map((f) => [f.name, f.sha]));
  try { store.setItem(key, JSON.stringify({ at: Date.now(), build, files })); } catch { /* private window */ }
  return files;
}

export async function start({ document, address, base = root, fetch, store }) {
  const path = decodeURI(address).slice(decodeURI(base).length).replace(/index\.html$/, '').replace(/\/?$/, '/').replace(/^\/$/, '');
  const lost = document.querySelector('.lost');
  if (lost && !/^\d{4}\/[^/]+\/$/.test(path)) return;
  const title = lost?.querySelector('.t'), sorry = title?.dataset.sorry || title?.textContent;
  if (lost) title.textContent = 'Looking for this homily';
  try {
    const built = await (await fetch(`${base}homilies.json`, { cache: 'no-cache' })).json();
    const { site } = built, now = await newest(built, { fetch, store });
    const { NAME, arrange, pages, parse } = await import('./render.js');

    const have = new Map(built.homilies.map((h) => [h.stem, h]));
    const names = Object.keys(now).filter((n) => NAME.test(n)).map((n) => n.slice(0, -3));
    const read = async (stem) => {
      const { repo, branch, folder } = site.source;
      const reply = await fetch(`https://raw.githubusercontent.com/${repo}/${branch}/${folder}/${encodeURIComponent(stem)}.md`);
      if (!reply.ok) throw new Error(`GitHub answered ${reply.status}`);
      return { ...parse(stem, await reply.text()), stem, ...glassOf(have.get(stem)) }; // changed words keep their picture
    };
    let changed = have.size !== names.filter((n) => have.has(n)).length;
    const list = await Promise.all(names.map(async (stem) => {
      const sha = now[`${stem}.md`];
      if (have.get(stem)?.sha === sha) return have.get(stem);
      if (built.drafts[stem] === sha) return null;
      changed = true;
      return read(stem).catch(() => have.get(stem)); // unreadable just now: keep the built one, if any
    }));
    const panes = document.querySelectorAll('.glass>*').length; // fewer than were built: the browser kept an older page
    if (!changed && !lost && (path || panes === have.size)) return;

    const homilies = arrange(list.filter((h) => h?.date)); // a draft has no date
    if (!homilies.length) return;
    const view = pages(homilies, { site, link: (h) => `${base}${h.slug}/`, home: base });
    const { arrive, joinList, joinSteps, joinWords } = await import('./join.js');
    if (!path) {
      const known = new Map([...arrange(built.homilies), ...homilies].map((h) => [`${base}${h.slug}/`, h]));
      await joinList(document, { html: view.listPage(), now: homilies, known, base });
      return;
    }
    const here = homilies.find((h) => `${h.slug}/` === path);
    const page = document.querySelector('.page');
    if (!here) { // taken out of digi-twin, or marked as a draft again
      if (!lost) page.outerHTML = `<div class="page lost"><header class="top"><div class="in"><h1><span class="t">This page is not here</span></h1><p class="when"><a href="${base}">See all the homilies</a></p></div></header></div>`;
      return;
    }
    if (page.dataset.stem === here.stem && !here.body) { // these words are current; only its neighbours may be new
      joinSteps(document, { html: view.steps(here), address });
      return;
    }
    const full = here.body ? here : Object.assign(here, { body: (await read(here.stem)).body });
    (lost ? arrive : joinWords)(document, { html: view.homilyPage(full), address });
    document.title = full.title;
  } catch (e) {
    console.info('Showing the homilies as last built.', e.message);
  } finally {
    if (lost?.isConnected && title.textContent !== sorry) title.textContent = sorry;
  }
}

if (typeof window !== 'undefined' && typeof process === 'undefined') {
  import('./label.js').then(({ label }) => label(document));
  start({ document, address: location.origin + location.pathname, fetch: (...a) => fetch(...a), store: { getItem: (k) => sessionStorage.getItem(k), setItem: (k, v) => sessionStorage.setItem(k, v) } });
}
