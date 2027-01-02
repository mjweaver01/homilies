// The first letter of a homily, as in an old book: gold leaf on a colored ground, a vine winding behind it, and a
// sprig down the margin. The same homily always gets the same letter. What grows on the vine belongs to the season,
// how it winds and which colors it runs through belong to the homily.
import { LEAD, dice, mix, seed } from './glass.js';
import { letters } from './letters.js';
import { glass } from './season.js';

const n1 = (n) => String(Math.round(n * 10) / 10);
const rad = Math.PI / 180;
const polar = ([x, y], r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)];
const pt = ([x, y]) => `${n1(x)} ${n1(y)}`;

const GOLD = ['#fff3c4', '#f6c445', '#b9781a'];
const grounds = [['#14306f', '#8f1230'], ['#8f1230', '#14306f'], ['#12502f', '#8f1230'], ['#3d1a6b', '#0f5560'], ['#14306f', '#12502f'], ['#7a1030', '#3d1a6b']];

/* ---------- what grows: each is drawn growing upward from 0 0, about 10 tall ---------- */

const ring = (n, draw, from = 0) => Array.from({ length: n }, (_, i) => draw(from + (i * 360) / n)).join('');
const turned = (a, s) => `<g transform="rotate(${n1(a)})">${s}</g>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const vein = (d) => `<path d="${d}" fill="none" stroke-width=".7"/>`;
const five = (fill, heart) => ring(5, (a) => turned(a, shape('M0 0C-5-2-5-8 0-9C5-8 5-2 0 0Z', fill))) + dot(0, 0, 2.3, heart);

const LEAF = shape('M0 0C-4.5-3-4-8 0-11C4-8 4.5-3 0 0Z', '#57b457') + vein('M0-1V-8');
const IVY = shape('M0 0C-2-1-6 0-6-4C-4-4-5-7-3-7C-2-7-1-10 0-11C1-10 2-7 3-7C5-7 4-4 6-4C6 0 2-1 0 0Z', '#3f9f58') + vein('M0-1V-8M0-2L-4-4M0-2L4-4');
const HOLLY = shape('M0 0Q-1-2-4-2Q-3-4-5-6Q-3-7-3-9Q-1-9 0-12Q1-9 3-9Q3-7 5-6Q3-4 4-2Q1-2 0 0Z', '#2f9150') + vein('M0-1V-9');
const THORN = shape('M-1.8 0L0-8L1.8 0Z', '#e7cfa0');
const FLAME = shape('M0 0C-6-2-4-7-1-8C-1-10 0-11 1-13C2-10 6-5 4-1C3 0 1 .5 0 0Z', '#ff8a2b') + shape('M0-.5C-2-2-1-5 .5-7C2-5 2-1.5 0-.5Z', '#ffe08a');
const flora = {
  advent: { leaf: IVY, flower: five('#ffd0dc', '#f6c445') }, // the rose of the carol
  christmas: { leaf: HOLLY, flower: dot(-3, 1.6, 3.2, '#e8324a') + dot(3, 1.6, 3.2, '#e8324a') + dot(0, -3.4, 3.2, '#ff6a6a') },
  epiphany: { leaf: LEAF, flower: shape(`M${ring(1, () => '')}0-10L2.300-2.300L10 0L2.300 2.300L0 10L-2.300 2.300L-10 0L-2.300-2.300Z`, '#ffe07a') + dot(0, 0, 2.2, '#fff') },
  lent: { leaf: THORN, flower: five('#b98af0', '#f6c445') },
  holyweek: { leaf: THORN, flower: five('#ff5a68', '#ffe59a') },
  easter: { leaf: LEAF, flower: ring(6, (a) => turned(a, shape('M0 0C-3.5-3-3-8 0-10.5C3-8 3.5-3 0 0Z', '#fff'))) + dot(0, 0, 2.3, '#f6c445') },
  pentecost: { leaf: FLAME, flower: turned(-32, FLAME) + turned(32, FLAME) + FLAME },
  ordinary: { leaf: IVY, flower: [[-4, -4], [0, -4.6], [4, -4], [-2, -0.6], [2, -0.6], [0, 2.8]].map(([x, y]) => dot(x, y, 2.6, '#9a63d8')).join('') },
};
const put = (what, at, a, size) => `<g transform="translate(${pt(at)}) rotate(${n1(a)}) scale(${n1(size)})">${what}</g>`;

/* ---------- how it winds ---------- */

// Scrolls: round turns that touch one another. The stem runs from each to the next, over one and under the next,
// and in every one a branch winds inward to a flower.
const C = { a: [26, 26], b: [74, 26], c: [74, 74], d: [26, 74] };
const layouts = ['dabc', 'dcba', 'abcd', 'adcb', 'cbad', 'badc', 'cdab', 'bcda'];

function vine(throws, { leaf, flower }) {
  const turns = layouts[Math.floor(throws() * layouts.length)].split('').map((k) => C[k]), R = 24;
  const stems = [], growth = [], rounds = [];
  let side = throws() < 0.5 ? 1 : -1;
  turns.forEach((c, i) => {
    const angle = (to) => Math.atan2(to[1] - c[1], to[0] - c[0]);
    const into = i ? angle(turns[i - 1]) : angle(turns[1]) + Math.PI, out = i < 3 ? angle(turns[i + 1]) : into + side * 1.2;
    let sweep = ((out - into) * side) % (2 * Math.PI);
    if (sweep <= 0.01) sweep += 2 * Math.PI;
    const far = sweep > Math.PI ? 1 : 0, way = side > 0 ? 1 : 0;
    let d = `M${pt(polar(c, R, into))}A${R} ${R} 0 ${far} ${way} ${pt(polar(c, R, out))}`;
    // the branch: half turns, each tighter than the one before
    let a = out, r = R, at = polar(c, R, out);
    for (const next of [R * 0.74, R * 0.5, R * 0.34]) {
      a += side * Math.PI;
      const to = polar(c, next, a), half = (r + next) / 2;
      d += `A${n1(half)} ${n1(half)} 0 0 ${way} ${pt(to)}`;
      at = to; r = next;
    }
    stems.push(d);
    rounds.push(c);
    const halves = [R, R * 0.74, R * 0.5];
    const deep = (b) => { // how far from the middle the stem is, b after it came in
      const k = Math.floor((b - sweep) / Math.PI), [from, to] = [halves[k], halves[k + 1]];
      return b <= sweep ? R : (from + to) / 2 + ((from - to) / 2) * Math.cos((b - sweep) % Math.PI);
    };
    for (let b = 0.45; b < sweep + 4.6; b += 0.85 + throws() * 0.35) { // leaves, leaning the way the stem runs, outward and inward in turn
      const where = into + side * b, outer = !(growth.length % 2), wide = deep(b) + (outer ? 1.2 : -1.2);
      growth.push(put(leaf, polar(c, wide, where), where / rad + (outer ? 90 : -90) + side * (outer ? 50 : 128), 0.85 + throws() * 0.25));
    }
    growth.push(put(flower, polar(c, R * 0.06, a), throws() * 50 - 25, 1.05));
    side = -side;
  });
  return { rounds, stems, growth };
}

// The sprig in the margin: a stem that sways from side to side, a leaf at every turn.
function sprig(throws, { leaf, flower }, tall) {
  const step = 17, x = -15, n = Math.floor((tall - 8) / step);
  let d = `M${x} 4`, out = '', side = throws() < 0.5 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const y = 4 + i * step;
    d += `C${x + side * 4} ${y + step * 0.35} ${x + side * 4} ${y + step * 0.65} ${x} ${y + step}`;
    out += put(leaf, [x + side * 2.6, y + step / 2], side * 125, 0.5) + put(leaf, [x - side * 0.4, y + step * 0.95], -side * 46, 0.46);
    side = -side;
  }
  return { d, growth: out + put(flower, [x, 4 + n * step + 2], 0, 0.72) + put(flower, [x, 5], 0, 0.6) };
}

/* ---------- the letter ---------- */

const stem = (d) => `<path d="${d}" stroke="${LEAD}" stroke-width="4.4"/>`, over = (d, color) => `<path d="${d}" stroke="${color}" stroke-width="2.4"/>`;

// Its picture: a panel of 100 by 100 from 0 0, with room at the left and below for the sprig.
const BOX = { left: 24, top: 4, right: 4, tall: 168 };
function draw({ season, stem: name }, letter, mark) {
  const throws = dice(seed(`${name} ${letter}`)), grows = flora[season], [deep, mid, pale] = glass[season];
  const own = mix(deep, LEAD, 0.35), [first, second] = grounds[Math.floor(throws() * grounds.length)];
  const { rounds, stems, growth } = vine(throws, grows), side = sprig(throws, grows, BOX.tall - 20), bine = mix(pale, '#fff6df', 0.6);
  const [[l, t, r, f], , d] = letters[letter], big = Math.min(76 / (f - t), (mark ? 70 : 82) / (r - l), mark ? 1 : 1.1);
  const seat = `translate(${n1((mark ? 56 : 50) - ((l + r) / 2) * big)} ${n1(50 - ((t + f) / 2) * big)}) scale(${Math.round(big * 1000) / 1000})`;
  const quote = mark ? `<path transform="translate(6.5 59) scale(.68)" d="${letters[mark][2]}" fill="${GOLD[0]}" stroke="${LEAD}" stroke-width="4" paint-order="stroke"/>` : '';
  const corner = [[1, 1], [99, 1], [99, 99], [1, 99]].map(([x, y]) => `<path d="M${x} ${y - 3.6}L${x + 3.6} ${y}L${x} ${y + 3.6}L${x - 3.6} ${y}Z" fill="${mid}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-BOX.left} ${-BOX.top} ${100 + BOX.left + BOX.right} ${BOX.tall}"><defs><linearGradient id="g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${GOLD[0]}"/><stop offset=".45" stop-color="${GOLD[1]}"/><stop offset="1" stop-color="${GOLD[2]}"/></linearGradient><clipPath id="p"><path d="M5.6 5.6H94.4V94.4H5.6Z"/></clipPath><path id="l" d="${d}"/><clipPath id="c"><use href="#l"/></clipPath></defs>
<g fill="none" stroke-linecap="round">${stem(side.d)}${over(side.d, mid)}</g><g stroke="${LEAD}" stroke-width="1" stroke-linejoin="round">${side.growth}</g>
<path d="M1 1H99V99H1Z" fill="url(#g)" stroke="${LEAD}" stroke-width="1.4"/><path d="M5 5H95V95H5Z" fill="${own}" stroke="${LEAD}" stroke-width="1.2"/>
<g clip-path="url(#p)"><g stroke="${GOLD[1]}" stroke-width=".8">${rounds.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="21" fill="${i % 2 ? second : first}"/>`).join('')}</g>
<g fill="none" stroke-linecap="round">${stem(stems.join(''))}${over(stems.join(''), bine)}</g><g stroke="${LEAD}" stroke-width="1" stroke-linejoin="round">${growth.join('')}</g></g>
<g transform="${seat}"><use href="#l" fill="none" stroke="${LEAD}" stroke-width="4.6" stroke-linejoin="round"/><use href="#l" fill="url(#g)"/><g clip-path="url(#c)"><use href="#l" fill="none" stroke="#fffbe6" stroke-width="2.4" stroke-opacity=".8"/></g></g>${quote}
<g stroke="${LEAD}" stroke-width="1.2">${corner}</g></svg>`;
}

// How a paragraph opens: marks that come first, then the letter; marks that come right after it stay in the text.
const OPENS = /^((?:<(?:em|strong|a)\b[^>]*>)*)((?:&quot;|["“‘'(\[])*)([A-Za-z0-9])/;

// Sets the letter in a paragraph. It stays in the text, where it is read aloud, found and copied as always:
// style.css only draws the picture in its place.
export function illuminate(h, html) {
  const open = html.replace(/^<p>/, '').match(OPENS);
  if (!open || !html.startsWith('<p>')) return html;
  const marks = open[2].replace(/&quot;/g, '"'), letter = open[3].toUpperCase();
  const mark = /["“]/.test(marks) ? '"' : /['‘]/.test(marks) ? "'" : '', wide = letters[letter][1] + [...marks].length * 0.34;
  const uri = draw(h, letter, mark).replace(/\n/g, '').replace(/"/g, "'").replace(/[%#<>&]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const end = 3 + open[0].length; // a mark right after the letter, as in I'm, would be taken for a part of it
  const rest = html.slice(end).replace(/^(&#39;|&quot;|[^\w\s<&])/, '<span>$1</span>');
  const long = html.replace(/<[^>]+>|&\w+;|&#\d+;/g, '').length; // a short opening is set larger, to stand level with its letter
  return `<p class="first${long < 60 ? ' brief' : long < 125 ? ' short' : ''}" style="--wide:${wide.toFixed(2)};--letter:url(&quot;data:image/svg+xml,${uri}&quot;)">${html.slice(3, end)}${rest}`;
}
