// The rose window: one pane for each homily, every line of lead leading back to the cross.
import { light, sheen } from './glass.js';
import { pictures } from './pictures.js';
import { glass } from './season.js';

const f = (n) => n.toFixed(1).replace(/\.0$/, '');
const f2 = (n) => String(Math.round(n * 100) / 100);
const f3 = (n) => String(Math.round(n * 1000) / 1000);

const INNER = 52, OUTER = 193;

// How many panes stand in each ring, from the middle outward, and the lines between the rings. A ring of c panes is
// just deep enough for c round lights that touch, so the more panes, the thinner the ring. Of all the ways to share
// the homilies out, this takes the one whose smallest light is the largest.
const shared = new Map();
function rings(n) {
  if (shared.has(n)) return shared.get(n);
  const room = Math.log(OUTER / INNER), deep = (c) => { const s = Math.sin(Math.PI / Math.max(c, 3)); return Math.log((1 + s) / (1 - s)); };
  let best = { small: 0, counts: [n], lines: [INNER, OUTER] };
  for (let k = 1; k <= 6; k++) for (let first = 6; first * k <= n; first++) for (let more = 0; first * k + (more * k * (k - 1)) / 2 <= n && (k > 1 || !more); more++) {
    const counts = Array.from({ length: k }, (_, i) => first + more * i);
    counts[k - 1] += n - counts.reduce((a, b) => a + b);
    const spare = (room - counts.reduce((t, c) => t + deep(c), 0)) / k, lines = [INNER];
    if (spare < 0) continue;
    for (const c of counts) lines.push(lines.at(-1) * Math.exp(deep(c) + spare));
    const small = Math.min(...counts.map((c, i) => { const s = Math.sin(Math.PI / c); return (lines[i + 1] * s) / (1 + s); }));
    if (small > best.small + 0.01) best = { small, counts, lines };
  }
  shared.set(n, best);
  return best;
}

// Where every pane stands. With `was`, the window is on its way from those homilies to these: e runs from 0 to 1,
// and each ring opens for the panes that join it and closes over the ones that leave. A pane that moves to another
// ring is in both until then.
export function plan(now, was = now, e = 1) {
  const spread = (homilies) => { let n = 0; return rings(homilies.length).counts.map((c) => homilies.slice(n, n += c)); };
  const from = spread(was), to = spread(now), mix = (a, b) => a + (b - a) * e, out = [];
  const line = (i) => mix(...[was, now].map((h) => rings(h.length).lines[i] ?? OUTER));
  for (let i = 0; i < Math.max(from.length, to.length); i++) {
    const old = from[i] || to[i], next = to[i] || from[i];
    const before = new Set(old.map((h) => h.stem)), after = new Set(next.map((h) => h.stem));
    const all = [...next, ...old.filter((h) => !after.has(h.stem))].sort((a, b) => (a.stem < b.stem ? -1 : 1));
    const part = (h) => mix(before.has(h.stem) ? 1 : 0, after.has(h.stem) ? 1 : 0), whole = all.reduce((t, h) => t + part(h), 0);
    let a = i % 2 ? 0 : mix(-Math.PI / old.length, -Math.PI / next.length);
    all.forEach((h) => {
      const w = (2 * Math.PI * part(h)) / whole;
      out.push({ h, leaving: !to[i] || !after.has(h.stem), ring: i, ...opening(line(i), line(i + 1), a + w / 2, w) });
      a += w;
    });
  }
  return out;
}

// The opening in the stone for one pane: round at the head, about the middle of its light, with straight sides that
// run in to a narrow foot. The stone between two openings is equally wide everywhere.
function opening(r0, r1, a, w) {
  const depth = r1 - r0, stone = Math.min(3.6, 1.2 + depth * 0.035), top = r1 - stone / 2, foot = r0 + stone / 2;
  const wide = Math.min(w, 1.9) / 2, s = Math.sin(wide);
  let far = (top + stone / 2) / (1 + s), r = far * s - stone / 2; // touching both sides and the head
  if (far - r < foot) { r = Math.max(0, (top - foot) / 2); far = top - r; } // a ring that is still opening
  return { a, w, wide, stone, top, foot, far, r: Math.max(0, r) };
}
// A point of that opening: x across, y outward from the middle of the window.
const on = (a, x, y) => `${f2(x * Math.cos(a) + y * Math.sin(a))} ${f2(x * Math.sin(a) - y * Math.cos(a))}`;

function outline({ a, wide, stone, foot, far, r }, less = 0) {
  const [s, c] = [Math.sin(wide), Math.cos(wide)], R = Math.max(0, r - less), low = foot + less;
  const at = (k) => on(a, k * R * c, far - R * s), y = Math.min(low, far - R * s), x = Math.max(0, (y * s - stone / 2 - less) / c);
  return `M${on(a, -x, y)}L${on(a, x, y)}L${at(1)}A${f2(R)} ${f2(R)} 0 1 0 ${at(-1)}Z`;
}

// Small round lights down the foot of a pane, where it is long enough.
function roundels({ a, wide, stone, foot, far, r }) {
  let out = '', y = far - r;
  for (;;) {
    const k = Math.sin(wide), size = Math.min((y * k - stone) / (1 + k), r * 0.4) - 0.8;
    if (size < 1.6 || y - 2 * size - 1.6 < foot + stone) return out;
    y -= size + 1.2;
    for (const c of [size, size * 0.5]) out += `M${on(a, -c, y)}A${f2(c)} ${f2(c)} 0 1 1 ${on(a, c, y)}A${f2(c)} ${f2(c)} 0 1 1 ${on(a, -c, y)}Z`;
    y -= size;
  }
}

// The pieces of one pane: glass in the color of its season with a deeper edge, a row of pearls around the light, the light with the homily's picture, and the gleam as it lights. The picture stands upright
// wherever the pane is, as in a real rose window.
const picture = (h) => light(h, pictures[h.picture]);
const RIM = 65; // the light is 58 wide, the pearls stand around it
export function pieces({ h, ...o }) {
  const [deep, mid, pale] = glass[h.season], { a, foot, far, r } = o, whole = r > 3 ? outline(o) : ''; // too narrow for glass: only stone
  const seat = `translate(${on(a, 0, far)}) scale(${f3(whole ? (r - 0.6) / RIM : 0)})`;
  return [
    { d: whole, fill: deep },
    { d: whole && outline(o, o.stone * 0.75), fill: mid },
    { d: whole && `M${on(a, 0, far)}L${on(a, 0, foot)}`, class: 'lead' },
    { d: whole && roundels(o), fill: pale, 'fill-rule': 'evenodd' },
    { transform: seat, class: 'rim', inside: `<circle r="${RIM - 0.5}" fill="${mid}"/><circle class="pearls" r="61.5" stroke="${pale}" pathLength="36"/>` },
    { transform: seat, class: 'picture', inside: picture(h) },
    { d: whole, class: 'gleam', fill: pale },
  ];
}
const draw = ({ inside, ...o }) => `<${inside ? 'g' : 'path'}${Object.entries(o).map(([k, v]) => ` ${k}="${v}"`).join('')}${inside ? `>${inside}</g>` : '/>'}`;

// The small three-sided lights between the heads of a ring, each holding one round jewel.
export const tracery = (slots) => slots.filter((s) => s.r > 3).map((s, _, open) => { // over a pane that is still too narrow, its neighbors meet
  const ring = open.filter((o) => o.ring === s.ring), next = ring[(ring.indexOf(s) + 1) % ring.length], q = s.top;
  const turn = 2 * Math.PI, right = s.a + s.w / 2, gap = ((next.a - next.w / 2 - right + 1.5 * turn) % turn) - turn / 2, b = right + gap / 2;
  const side = (o) => { // the edge of the stone about the head of a neighbor
    const p = o.r + o.stone, d = o.far * Math.sin(o.w / 2), y = o.far * Math.cos(o.w / 2);
    return { p, over: (p - d) / (o.stone / 2), tip: y + Math.sqrt(Math.max(0, p * p - d * d)), end: Math.acos(Math.min(1, (o.far ** 2 + q * q - p * p) / (2 * o.far * q))), y, far: o.far };
  };
  const l = side(s), n = side(next), tip = Math.max(l.tip, n.tip), seen = Math.max(0, Math.min(1, l.over, n.over));
  if (s === next || !seen || q - tip < 2.5) return '';
  const from = s.a + l.end, to = right + gap + next.w / 2 - n.end;
  const p = (l.p + n.p) / 2, far = (l.far + n.far) / 2, y = (l.y + n.y) / 2, t = ((p + q) ** 2 - far * far) / (2 * (p + q - y)), r = q - t;
  const shade = seen < 0.995 ? ` opacity="${f2(seen)}"` : '', [A, B, T] = [on(from, 0, q), on(to, 0, q), on(b, 0, tip)], mid = on(b, 0, t);
  const [cx, cy] = mid.split(' '), jewel = (k, more) => `<circle cx="${cx}" cy="${cy}" r="${f2(r * k)}" ${more}/>`;
  const edge = [`M${T}A${f2(l.p)} ${f2(l.p)} 0 0 0 ${A}`, `M${A}A${f2(q)} ${f2(q)} 0 0 1 ${B}`, `M${B}A${f2(n.p)} ${f2(n.p)} 0 0 0 ${T}`];
  return `<g${shade}>${edge.map((d, k) => `<path d="${d}L${mid}Z" fill="${k === 1 ? '#3f86dd' : '#2257b0'}"/>`).join('')}${
    r > 2.2 ? jewel(0.86, 'fill="#cfe4ff"') + jewel(0.62, 'fill="#c8203c"') + jewel(0.26, 'fill="#ffd86b" stroke="none"') : ''}</g>`;
}).join('');

// A homily's own light, as in its pane. With `fill`, it covers its box and is cut off at the edges.
export const icon = (h, fill) => `<svg class="glass-icon" viewBox="-58.5 -58.5 117 117"${fill ? ' preserveAspectRatio="xMidYMid slice"' : ''} aria-hidden="true"><defs>${sheen}</defs><g class="picture">${picture(h)}</g></svg>`;

// A narrow band of glass around the whole window, and one around the middle.
function border(near, far, n) {
  const at = (r, i) => on(((i - 0.5) * 2 * Math.PI) / n, 0, r), tones = ['#2360bd', '#b3152f', '#2360bd', '#e09c1f'];
  return Array.from({ length: n }, (_, i) => `<path d="M${at(near, i)}L${at(far, i)}A${far} ${far} 0 0 1 ${at(far, i + 1)}L${at(near, i + 1)}A${near} ${near} 0 0 0 ${at(near, i)}Z" fill="${tones[i % 4]}"/>`).join('');
}

export function roseWindow(homilies, { href, only, id = 'w' } = {}) {
  const slots = plan(homilies), cross = 'M-6-34H6V-13H25V-1H6V34H-6V-1H-25V-13H-6Z';
  if (only !== undefined) {
    const panes = slots.map(({ h, ...o }) => draw({ d: outline(o), fill: h.stem === only ? glass[h.season][1] : '#4b3d63' })).join('');
    return `<svg class="mini" viewBox="-200 -200 400 400" aria-hidden="true"><g>${panes}</g><path d="${cross}" transform="scale(1.25)" fill="#fff6df"/></svg>`;
  }
  const panes = slots.map((s) => `<a href="${href(s.h)}" tabindex="-1">${pieces(s).map(draw).join('')}</a>`).join('');
  // The light that opens the page lies over the glass, so the window itself is drawn only once: the color it casts on
  // the wall, the night, the sun and the cross. style.css moves them. They come first, or the lit window could show before them.
  const outer = slots.filter((s) => s.ring === slots.at(-1).ring), cast = [...outer, outer[0]].map((s) => glass[s.h.season][1]).join();
  return `<div class="window"><i class="cast" style="background:conic-gradient(${cast})"></i><i class="night"></i><i class="sun"></i><i class="cross"></i><svg class="rose" viewBox="-212 -212 424 424" aria-hidden="true">
<defs>${sheen}<radialGradient id="${id}l" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="206"><stop offset="0" stop-color="#fff8e0" stop-opacity=".7"/><stop offset=".25" stop-color="#fff1cf" stop-opacity=".26"/><stop offset=".6" stop-color="#fff1cf" stop-opacity=".03"/><stop offset="1" stop-color="#1a0f2c" stop-opacity=".22"/></radialGradient>
<radialGradient id="${id}c" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="46"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#ffe9b0"/><stop offset="1" stop-color="#f3b84a"/></radialGradient></defs>
<circle r="211" fill="#5a4a73"/><circle r="207.5" fill="#17102a"/>
<g class="edge">${border(196.5, 205, 96)}</g>
<g class="glass" stroke="#17102a" stroke-width="1.6" stroke-linejoin="round">${panes}</g><g class="tracery" stroke="#17102a" stroke-width="1.4" stroke-linejoin="round">${tracery(slots)}</g>
<g class="edge">${border(43.5, 49.5, 32)}</g><circle class="heart" r="43.5" fill="url(#${id}c)" stroke="#17102a" stroke-width="2.4"/>
<circle class="light" r="206" fill="url(#${id}l)" pointer-events="none"/>
<path d="${cross}" fill="#fffdf6" stroke="#17102a" stroke-width="2.4" stroke-linejoin="round"/></svg></div>`;
}
