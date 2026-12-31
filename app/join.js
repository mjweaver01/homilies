// Brings what is newer in digi-twin into a page that is already open, in place. Whatever is unchanged
// stays the same element, so the scroll position, the focus and every link are kept.
import { pieces, plan, tracery } from './window.js';

const make = (document, html) => Object.assign(document.createElement('template'), { innerHTML: html }).content;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const may = ({ defaultView: w, hidden }) => !hidden && !!w?.matchMedia && !w.matchMedia('(prefers-reduced-motion: reduce)').matches;
const appear = (el, delay = 0) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay, easing: 'ease-out', fill: 'backwards' });

// Makes the children of `box` those of `fresh`, keeping each one that has the same key. Returns the new ones.
function weave(box, fresh, key, keep = () => {}) {
  const keyed = (el) => {
    const seen = {};
    return [...el.children].map((c) => { const k = key(c); seen[k] = (seen[k] || 0) + 1; return [`${k} ${seen[k]}`, c]; });
  };
  const next = keyed(fresh), had = new Map(keyed(box)), wanted = new Set(next.map(([k]) => k)), added = [];
  for (const [k, el] of had) if (!wanted.has(k)) el.remove();
  let spot = box.firstElementChild;
  for (const [k, el] of next) {
    const old = had.get(k);
    if (old) keep(old, el); else added.push(el);
    if (old && old === spot) spot = spot.nextElementSibling;
    else box.insertBefore(old || el, spot);
  }
  return added;
}

/* ---------- the list page ---------- */

export async function joinList(document, { html, now, known, base }) {
  const fresh = make(document, html), both = (q) => [document.querySelector(q), fresh.querySelector(q)];
  const [glass] = both('.glass');
  if (!glass) { document.body.replaceChildren(fresh); return; } // a cached page from before this file
  const address = (el) => new URL((el.matches('a') ? el : el.querySelector('a')).getAttribute('href'), base).href;
  const was = [...glass.children].map((a) => known.get(address(a)));
  if (may(document)) { // let the window finish lighting: the new panes come after it
    const lights = (glass.closest('.window') || glass).getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}));
    await Promise.race([Promise.all(lights), sleep(4500)]);
  }
  const lively = may(document) && was.every(Boolean);
  joinRows(...both('.list'), address, lively);
  await Promise.all([
    joinWindow(...both('.rose'), { now, was, address, lively }),
    reword(...both('.new a'), lively), reword(...both('figcaption'), lively),
  ]);
}

function joinRows(list, fresh, address, lively) {
  const { defaultView: view, body } = list.ownerDocument;
  const place = (el) => el.getBoundingClientRect();
  const spots = new Map([...list.querySelectorAll('section, li')].map((el) => [el, place(el)]));
  const past = place(list.previousElementSibling).bottom < view.innerHeight / 4; // they have scrolled on, to read the list

  body.style.overflowAnchor = 'none'; // or the browser's own correction would come on top of this one
  const added = [];
  added.push(...weave(list, fresh, (section) => section.dataset.key, (section, next) => {
    section.querySelector('header p').textContent = next.querySelector('header p').textContent;
    added.push(...weave(section.querySelector('ol'), next.querySelector('ol'), address, (row, to) => {
      const [a, b] = [row, to].map((el) => el.querySelector('a'));
      if (a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML;
    }));
  }));
  if (past) { // keep the line they are reading where it was
    const [row, was] = [...spots].find(([el, r]) => el.isConnected && el.matches('li') && r.bottom > 0) || [];
    if (row) view.scrollBy(0, place(row).top - was.top);
  }
  setTimeout(() => body.style.removeProperty('overflow-anchor'), 1000);
  if (!lively) return;

  // Rows that made room glide from where they were, and the new ones appear in the space.
  const shift = new Map([...spots].filter(([el]) => el.isConnected).map(([el, r]) => [el, [r.left - place(el).left, r.top - place(el).top]]));
  for (const [el, [x, y]] of shift) {
    const [px, py] = (el.matches('li') && shift.get(el.closest('section'))) || [0, 0];
    if (Math.abs(x - px) + Math.abs(y - py) > 0.5) el.animate([{ transform: `translate(${x - px}px, ${y - py}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)' });
  }
  for (const el of added) appear(el, 350);
}

async function reword(el, to, lively) {
  const change = () => { if (to.hasAttribute('href')) el.setAttribute('href', to.getAttribute('href')); el.textContent = to.textContent; };
  if (el.textContent === to.textContent) return;
  if (!lively) { change(); return; }
  const box = el.parentElement, tall = box.offsetHeight;
  await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then((a) => { change(); a.cancel(); });
  appear(el);
  if (box.offsetHeight !== tall) box.animate([{ height: `${tall}px` }, { height: `${box.offsetHeight}px` }], { duration: 400, easing: 'ease-in-out' }); // one line more or less
}

async function joinWindow(svg, fresh, { now, was, address, lively }) {
  const [glass, next] = [svg, fresh].map((s) => s.querySelector('.glass')), stone = svg.querySelector('.tracery');
  const old = new Map([...glass.children].map((a, i) => [was[i]?.stem, a]));
  const added = weave(glass, next, address, (pane, to) => {
    const [a, b] = [pane, to].map((el) => el.querySelector('.picture'));
    if (a && b && a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML;
  }), panes = [...glass.children];
  const pane = new Map(now.map((h, i) => [h.stem, panes[i]])), ghost = new Map();
  const draw = (slots) => {
    for (const slot of slots) {
      const el = (slot.leaving ? ghost : pane).get(slot.h.stem);
      pieces(slot).forEach((piece, i) => { for (const k of ['d', 'transform', 'fill']) if (k in piece) el.children[i].setAttribute(k, piece[k]); });
    }
    stone.innerHTML = tracery(slots);
  };

  if (lively) {
    // The rings open and the new panes stand in them unlit. Then their light comes, one after another.
    added.forEach((a, i) => a.style.setProperty('--wait', `${1 + Math.min(i * 0.25, 1.5)}s`));
    for (const { h, leaving } of plan(now, was, 0)) { // fades where it was, while it opens in its new ring
      if (!leaving) continue;
      const el = old.get(h.stem).cloneNode(true);
      el.setAttribute('style', 'pointer-events:none');
      for (const part of [el, ...el.children]) part.style.animation = 'none';
      ghost.set(h.stem, glass.appendChild(el));
    }
    await new Promise((done) => {
      let first;
      const step = (t) => {
        const p = Math.min(1, (t - (first ??= t)) / 1100), e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
        draw(plan(now, was, e));
        for (const el of ghost.values()) el.style.opacity = 1 - e;
        if (p < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    for (const el of ghost.values()) el.remove();
    await Promise.race([Promise.all(added.flatMap((a) => a.getAnimations({ subtree: true })).map((a) => a.finished.catch(() => {}))), sleep(4000)]);
  }
  draw(plan(now));
  for (const a of panes) a.removeAttribute('style');
  const [cast, to] = [svg, fresh].map((s) => s.parentElement?.querySelector('.cast'));
  if (cast && to) cast.setAttribute('style', to.getAttribute('style'));
}

/* ---------- a homily's own page ---------- */

const settle = (base) => (el) => el.outerHTML.replace(/href="([^"]*)"/g, (_, to) => `href="${new URL(to, base).href}"`);

// Only the paragraphs that changed are touched, and only they fade in.
export function joinWords(document, { html, address }) {
  const page = document.querySelector('.page'), to = make(document, html).querySelector('.page');
  const same = settle(address), kind = (el) => el.localName + el.className, added = [];
  const into = (box, next) => added.push(...weave(box, next, same));
  for (const q of ['.blown', '.own', 'h1', '.when']) {
    const [a, b] = [page, to].map((el) => el.querySelector(q));
    if (a && a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML; // a cached page can be older than its picture
  }
  page.querySelector('.back').replaceChildren(...to.querySelector('.back').children);
  added.push(...weave(page.querySelector('main'), to.querySelector('main'), kind, into));
  into(page.querySelector('.steps'), to.querySelector('.steps'));
  if (may(document)) for (const el of added) appear(el);
}

export function joinSteps(document, { html, address }) {
  const [box, to] = [document.querySelector('.steps'), make(document, html).querySelector('.steps')];
  const added = weave(box, to, settle(address));
  if (may(document)) for (const el of added) appear(el);
}

// A page that was still being looked for.
export function arrive(document, { html }) {
  const page = make(document, html).querySelector('.page');
  document.querySelector('.page').replaceWith(page);
  if (may(document)) appear(page);
}
