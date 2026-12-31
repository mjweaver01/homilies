// The rose window: one pane for each homily, every line of lead leading back to the cross.
import { light, sheen } from './glass.js';
import { pictures } from './pictures.js';
import { glass } from './season.js';

const f = (n) => n.toFixed(1).replace(/\.0$/, '');
const f2 = (n) => String(Math.round(n * 100) / 100);
const f3 = (n) => String(Math.round(n * 1000) / 1000);
const at = (r, a) => `${f(r * Math.sin(a))} ${f(-r * Math.cos(a))}`;

function rings(n) {
  const k = n <= 9 ? 1 : n <= 34 ? 2 : n <= 75 ? 3 : 4;
  const total = (k * (k + 1)) / 2 + k * 0.5;
  const out = [];
  let left = n;
  for (let i = 1; i <= k; i++) {
    const c = i === k ? left : Math.round((n * (i + 0.5)) / total);
    out.push(c);
    left -= c;
  }
  return out;
}

// A pane with straight sides and a round head, like the light of a rose window: M is where its own light stands.
const M = 0.5;
const arch = (r0, r1, a, share, gap) => {
  const w = Math.min(share, 0.9); // with only a few homilies
  const rm = r0 + (r1 - r0) * M, side = (k, r) => { const t = Math.max(0, w / 2 - gap / r); return at(r / Math.cos(t), a + k * t); };
  return { rm, side, broad: Math.max(0, rm * Math.tan(w / 2 - gap / rm)), head: `${f(r1 - rm)} ${f((a * 180) / Math.PI)} 0 0` };
};
function pane(r0, r1, a, w, gap) {
  const { rm, side, broad, head } = arch(r0, r1, a, w, gap);
  return `M${side(-1, r0)}L${side(1, r0)}L${side(1, rm)}A${f(broad)} ${head} ${side(-1, rm)}Z`;
}
// Every other quarter of it, for glass a shade deeper.
function quarters(r0, r1, a, w, gap) {
  const { rm, side, broad, head } = arch(r0, r1, a, w, gap), middle = at(rm, a);
  return `M${middle}L${at(r0, a)}L${side(-1, r0)}L${side(-1, rm)}ZM${middle}L${side(1, rm)}A${f(broad)} ${head} ${at(r1, a)}Z`;
}

const spread = (homilies) => { let n = 0; return rings(homilies.length).map((c) => homilies.slice(n, n += c)); };
const INNER = 50, OUTER = 193;

// Where every pane stands, from the middle outward. With `was`, the window is on its way from those
// homilies to these: e runs from 0 to 1, and each ring opens for the panes that join it and closes over
// the ones that leave. A pane that moves to another ring is in both until then.
export function plan(now, was = now, e = 1) {
  const from = spread(was), to = spread(now), mix = (a, b) => a + (b - a) * e, out = [];
  const ring = Array.from({ length: Math.max(from.length, to.length) }, (_, i) => {
    const old = from[i] || to[i], next = to[i] || from[i];
    const before = new Set(old.map((h) => h.stem)), after = new Set(next.map((h) => h.stem));
    const all = [...next, ...old.filter((h) => !after.has(h.stem))].sort((a, b) => (a.stem < b.stem ? -1 : 1));
    return {
      share: mix(from[i] ? 1 : 0, to[i] ? 1 : 0),
      start: i % 2 ? 0 : mix(-Math.PI / old.length, -Math.PI / next.length),
      all: all.map((h) => ({ h, leaving: !to[i] || !after.has(h.stem), part: mix(before.has(h.stem) ? 1 : 0, after.has(h.stem) ? 1 : 0) })),
    };
  });
  const unit = (OUTER - INNER) / ring.reduce((t, r) => t + r.share, 0);
  let r = INNER;
  for (const { share, start, all } of ring) {
    const depth = unit * share, whole = all.reduce((t, p) => t + p.part, 0);
    let a = start;
    for (const { h, leaving, part } of all) {
      const w = (2 * Math.PI * part) / whole;
      out.push({ h, leaving, r0: r + 3, r1: r + depth - 2, a: a + w / 2, w, depth });
      a += w;
    }
    r += depth;
  }
  return out;
}

// The pieces of one pane: glass in the color of its season, the lead that holds the light, the light with the homily's
// picture, and the gleam as it lights. The picture stands upright wherever the pane is, as in a real rose window.
const picture = (h) => light(h, pictures[h.picture]);
export function pieces({ h, r0, r1, a, w, depth }) {
  const [deep, mid, pale] = glass[h.season], open = depth > 14 && w * 0.33 * (r0 + 5) > 2.4; // too narrow for glass: only lead
  const { rm, side, broad } = arch(r0, r1, a, w, 1.8), size = Math.max(0, Math.min(broad, (r1 - r0) / 2) - 1.2);
  const [cx, cy] = at(rm, a).split(' '), whole = open ? pane(r0, r1, a, w, 1.8) : '';
  const bars = open ? [at(r0, a), at(r1, a), side(-1, rm), side(1, rm)].map((p) => `M${cx} ${cy}L${p}`).join('') : '';
  return [
    { d: whole, fill: mid },
    { d: open ? quarters(r0, r1, a, w, 1.8) : '', fill: deep },
    { d: bars, class: 'lead' },
    { transform: `translate(${cx} ${cy}) scale(${f3(open ? size / 58 : 0)})`, inside: h },
    { d: whole, class: 'gleam', fill: pale },
  ];
}
const draw = ({ inside, ...o }) => inside ? `<g class="picture" transform="${o.transform}">${picture(inside)}</g>` : `<${'d' in o ? 'path' : 'circle'}${Object.entries(o).map(([k, v]) => ` ${k}="${v}"`).join('')}/>`;

// The blue beads where the panes of a ring meet.
export const beads = (slots) => slots.map(({ r1, a, w, depth }) => {
  const r = r1 - depth * 0.09, [cx, cy] = at(r, a + w / 2).split(' ');
  return draw({ cx, cy, r: f(Math.max(0, Math.min(depth * 0.075, w * r * 0.12))) });
}).join('');

// A homily's own light, as in its pane.
export const icon = (h) => `<svg class="glass-icon" viewBox="-58.5 -58.5 117 117" aria-hidden="true"><defs>${sheen}</defs><g class="picture">${picture(h)}</g></svg>`;

export function roseWindow(homilies, { href, only, id = 'w' } = {}) {
  const slots = plan(homilies), cross = 'M-6-34H6V-13H25V-1H6V34H-6V-1H-25V-13H-6Z';
  if (only !== undefined) {
    const panes = slots.map(({ h, r0, r1, a, w }) => draw({ d: pane(r0, r1, a, w, 1.6), fill: h.stem === only ? glass[h.season][1] : '#4b3d63' })).join('');
    return `<svg class="mini" viewBox="-200 -200 400 400" aria-hidden="true"><g>${panes}</g><path d="${cross}" transform="scale(1.25)" fill="#fff6df"/></svg>`;
  }
  // --i is a pane's turn to light, 0 for the oldest homily and 1 for the newest; style.css does the lighting.
  const panes = slots.map((s, i) => `<a href="${href(s.h)}" tabindex="-1" style="--i:${f2(i / (slots.length - 1 || 1))}">${pieces(s).map(draw).join('')}</a>`).join('');
  return `<svg class="rose" viewBox="-206 -206 412 412" aria-hidden="true">
<defs>${sheen}<radialGradient id="${id}l" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="200"><stop offset="0" stop-color="#fff8e0" stop-opacity=".85"/><stop offset=".25" stop-color="#fff1cf" stop-opacity=".34"/><stop offset=".62" stop-color="#fff1cf" stop-opacity=".05"/><stop offset="1" stop-color="#1a0f2c" stop-opacity=".34"/></radialGradient>
<radialGradient id="${id}c" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="46"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#ffe9b0"/><stop offset="1" stop-color="#f3b84a"/></radialGradient></defs>
<circle r="204" fill="#5a4a73"/><circle r="198" fill="#17102a"/>
<g class="glass" stroke="#17102a" stroke-width="2.2" stroke-linejoin="round">${panes}</g><g class="beads" fill="#7fa7e8" stroke="#17102a" stroke-width="1.5">${beads(slots)}</g>
<circle r="47" fill="#17102a"/><circle class="heart" r="47" fill="url(#${id}c)" stroke="#17102a" stroke-width="3"/>
<circle class="light" r="198" fill="url(#${id}l)" pointer-events="none"/>
<path d="${cross}" fill="#fffdf6" stroke="#17102a" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}
