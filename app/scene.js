// A window for the middle of a homily's page: a wide scene in glass that runs on behind the stone from light to light.
// Its picture stands in the middle, as in its pane, and the country around it is made for it: the sky, where the light
// comes from, how the glass is cut, the land, and what else the homily speaks of most, in the side lights. No one is
// drawn in it. The same homily always gets the same window.
import { LEAD, dice, seed, sheet } from './glass.js';
import { disc, pictures, star, petal, cloud, spoken } from './pictures.js';
import { glass } from './season.js';

const W = 900, H = 640, FOOT = 478;
const r0 = Math.round, n1 = (n) => String(Math.round(n * 10) / 10);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* ---------- color: mixed the way the eye sees it, so that blue runs to gold without going gray ---------- */

const lin = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
const lab = (hex) => {
  const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(lin);
  const [l, m, s] = [0.4122 * r + 0.5363 * g + 0.0515 * b, 0.2119 * r + 0.6807 * g + 0.1074 * b, 0.0883 * r + 0.2817 * g + 0.63 * b].map(Math.cbrt);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
};
const hex = ([L, a, b]) => {
  const [l, m, s] = [L + 0.3963 * a + 0.2158 * b, L - 0.1056 * a - 0.0639 * b, L - 0.0895 * a - 1.2915 * b].map((x) => x ** 3);
  const c = [4.0767 * l - 3.3077 * m + 0.231 * s, -1.2685 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s];
  return `#${c.map((x) => r0(clamp(x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, '0')).join('')}`;
};
const blend = (a, b, e) => { const [x, y] = [lab(a), lab(b)]; return hex(x.map((v, i) => v + (y[i] - v) * e)); };
const shade = (c, by) => { const [L, a, b] = lab(c); return hex([clamp(L + by, 0.08, 0.99), a, b]); };
const along = (stops, t) => { const k = clamp(t, 0, 0.9999) * (stops.length - 1), i = Math.floor(k); return blend(stops[i], stops[i + 1], k - i); };

const skies = { // from the light outward
  dawn: ['#fff6c4', '#ffd25e', '#fb923c', '#d9466f', '#7b3fa8', '#3340a0', '#1f2a78'],
  day: ['#fffbe0', '#c9ecff', '#74c0f7', '#3a8be0', '#2361bd', '#1a4596', '#14337a'],
  night: ['#eaf5ff', '#8fc0ff', '#3f74d8', '#2450b0', '#1a3a90', '#142b72', '#0f1e56'],
  dusk: ['#ffe79a', '#ffb042', '#ef5f35', '#c0264a', '#7d1d5a', '#47195c', '#281548'],
  storm: ['#f3ecff', '#b3a6d8', '#7770b4', '#524f92', '#3a3a78', '#2a2b60', '#1d1d48'],
  glory: ['#fffde8', '#ffe88c', '#ffc53a', '#ee8f1e', '#b8472c', '#4b3590', '#1f2f86'],
  lamp: ['#fff3c0', '#ffc861', '#e8862e', '#b53a34', '#821c3c', '#591638', '#3a1030'],
};
const tint = { dawn: ['#ff9a6a', 0.1], day: ['#ffffff', 0], night: ['#172a78', 0.45], dusk: ['#7a1d50', 0.3], storm: ['#2c2c64', 0.35], glory: ['#ffb347', 0.08], lamp: ['#7a2430', 0.25] };

/* ---------- a sheet to draw on: pieces of one color are one path, so a window stays small ---------- */

function board(id, throws) {
  const used = new Map(), out = [];
  // Hand-made glass is never one even color: each sheet runs from lighter to deeper and back.
  const fill = (color) => {
    const [L, a, b] = lab(color), key = hex([r0(L * 22) / 22, r0(a * 40) / 40, r0(b * 40) / 40]);
    if (!used.has(key)) {
      const turn = throws() * 6.28, long = 34 + throws() * 50, name = `${id}${used.size.toString(36)}`;
      used.set(key, [name, `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x2="${r0(Math.cos(turn) * long)}" y2="${r0(Math.sin(turn) * long)}"><stop stop-color="${shade(key, 0.05)}"/><stop offset=".55" stop-color="${key}"/><stop offset="1" stop-color="${shade(key, -0.06)}"/></linearGradient>`]);
    }
    return `url(#${used.get(key)[0]})`;
  };
  return {
    defs: () => [...used.values()].map(([, d]) => d).join(''),
    html: () => out.join(''),
    raw: (s) => out.push(s),
    fill,
    lay(cells, lead = 2) { // [color, path] pieces that do not overlap
      const by = new Map();
      for (const [color, d] of cells) { const f = fill(color); by.set(f, (by.get(f) || '') + d); }
      out.push(`<g stroke-width="${lead}">${[...by].map(([f, d]) => `<path fill="${f}" d="${d}"/>`).join('')}</g>`);
    },
    draw(list, lead = 2) { // [color, path] pieces back to front
      let last = '', d = '', s = '';
      const done = () => { if (d) s += `<path fill="${last}" d="${d}"/>`; };
      for (const [color, p] of list) { const f = color === '|' ? 'none' : fill(color); if (f !== last) { done(); d = ''; last = f; } d += p; }
      done();
      out.push(`<g stroke-width="${lead}">${s}</g>`);
    },
  };
}
const poly = (pts) => { // points as steps from one to the next
  let [x, y] = pts[0].map(r0), d = `M${x} ${y}l`;
  pts.slice(1).forEach((p) => { const [a, b] = p.map(r0), [u, v] = [a - x, b - y]; d += `${d.endsWith('l') || u < 0 ? '' : ' '}${u}${v < 0 ? '' : ' '}${v}`; [x, y] = [a, b]; });
  return `${d}z`;
};

/* ---------- the sky ---------- */

// Rings of pieces around the light. `grow` is how much deeper each ring is than the one inside it, `swirl` how far the
// cuts turn on their way out, `wild` how uneven they are; with `rays`, every ring is cut at the same angles.
function around([cx, cy], colors, throws, { end = FOOT + 60, first = 26, grow = 1.25, size = 58, swirl = 0, wild = 0.3, rays = 0 }) {
  const cells = [], far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, end - 20 - cy)) + 30, lines = [0];
  for (let r = first, step = first; r < far + step; step = Math.min(step * grow, 96), r += step) lines.push(r);
  const waves = lines.map(() => [2 + Math.floor(throws() * 4), throws() * 6.3, 3 + Math.floor(throws() * 5), throws() * 6.3]);
  const edge = (j, a) => lines[j] + (j ? Math.min(lines[j] - lines[j - 1], 60) * wild * 0.5 * (Math.sin(a * waves[j][0] + waves[j][1]) + 0.5 * Math.sin(a * waves[j][2] + waves[j][3])) : 0);
  const twist = (r) => swirl * Math.log(1 + r / 60), at = (r, a) => [cx + r * Math.cos(a + twist(r)), cy + r * Math.sin(a + twist(r))];
  const spoke = Array.from({ length: rays }, (_, i) => ((i + (throws() - 0.5) * wild) * 2 * Math.PI) / rays), turn = throws() * 6.3;
  for (let j = 1; j < lines.length; j++) {
    const n = rays || Math.max(7, r0((Math.PI * (lines[j] + lines[j - 1])) / size)), off = throws() * 6.3;
    const cut = rays ? spoke.map((a) => a + turn) : Array.from({ length: n }, (_, i) => off + ((i + (throws() - 0.5) * wild) * 2 * Math.PI) / n);
    for (let i = 0; i < n; i++) {
      const a = cut[i], b = i + 1 < n ? cut[i + 1] : cut[0] + 2 * Math.PI, s = Math.max(1, Math.ceil(((b - a) * lines[j]) / 26));
      const outer = Array.from({ length: s + 1 }, (_, k) => { const t = a + ((b - a) * k) / s; return at(edge(j, t), t); });
      const inner = j > 1 ? Array.from({ length: s + 1 }, (_, k) => { const t = b + ((a - b) * k) / s; return at(edge(j - 1, t), t); }) : [[cx, cy]];
      const all = [...outer, ...inner];
      if (all.every(([x]) => x < 0) || all.every(([x]) => x > W) || all.every(([, y]) => y < 0) || all.every(([, y]) => y > end)) continue;
      const t = (lines[j] + lines[j - 1]) / 2 / far, ray = rays ? (i % 2 ? 0.1 : -0.1) : 0;
      cells.push([shade(along(colors, t ** 0.8 + ray * (0.4 + t) + (throws() - 0.5) * 0.14), (throws() - 0.5) * 0.07), poly(all)]);
    }
  }
  return cells;
}

// Long pieces that lie along the wind, or along still layers of air when `high` is small.
function layers([cx, cy], colors, throws, { high = 30, deep = 44, long = 120 }) {
  const cells = [], far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H * 0.75 - cy)), p = throws() * 6.3, q = throws() * 6.3;
  const line = (j) => (x) => -60 + j * deep + high * (Math.sin(x / 150 + p + j * 0.32) + 0.5 * Math.sin(x / 67 + q - j * 0.5)) + (j % 3) * 5;
  for (let j = 0; line(j)(0) < FOOT + 90; j++) cells.push(...strip(line(j), line(j + 1), throws, long, (x, y) => shade(along(colors, (Math.hypot(x - cx, (y - cy) * 1.3) / far) ** 0.85 + (throws() - 0.5) * 0.22), (throws() - 0.5) * 0.07), 0.9));
  return cells;
}

// The pieces between two lines that run across the window.
function strip(top, foot, throws, long, color, slant = 0.25, from = -20, to = W + 20) {
  const cells = [];
  let x = from - throws() * long * 0.5, low = x;
  while (x < to) {
    const next = x + long * (0.65 + throws() * 0.7), end = next + (throws() - 0.5) * 2 * slant * Math.min(long, 60), pts = [];
    const n = Math.max(1, r0((next - x) / 22)), m = Math.max(1, r0((end - low) / 22));
    for (let k = 0; k <= n; k++) { const u = x + ((next - x) * k) / n; pts.push([u, top(u)]); }
    for (let k = 0; k <= m; k++) { const u = end + ((low - end) * k) / m; pts.push([u, Math.max(foot(u), top(u) + 1)]); }
    const mid = (x + next) / 2;
    cells.push([color(mid, (top(mid) + foot(mid)) / 2), poly(pts)]);
    x = next; low = end;
  }
  return cells;
}

// Small diamond panes, for a room.
function panes([cx, cy], colors, throws) {
  const cells = [], [w, h] = [30, 40], far = 520;
  for (let j = -1; j * h < FOOT + 40; j++) for (let i = -1; i * w * 2 < W + 60; i++) {
    const x = i * w * 2 + (j & 1 ? w : 0), y = j * h;
    const t = Math.hypot(x - cx, y - cy) / far;
    cells.push([shade(along(colors, t + (throws() - 0.5) * 0.12), (throws() - 0.5) * 0.06), poly([[x, y - h], [x + w, y], [x, y + h], [x - w, y]])]);
  }
  return cells;
}

const stars = (throws, n, taken) => {
  const out = [];
  for (let k = 0; out.length < n && k < 200; k++) {
    const x = 20 + throws() * (W - 40), y = 26 + throws() * 330, big = 7 + throws() * 12;
    if (taken.some(([a, b, r]) => Math.hypot(a - x, b - y) < r + big + 14)) continue;
    taken.push([x, y, big + 12]);
    out.push(['#fff4c2', star(throws() < 0.5 ? 4 : 6, r0(x), r0(y), r0(big), r0(big * 0.3))]);
  }
  return out;
};

/* ---------- the land ---------- */

const GREEN = ['#a9d86a', '#5fb54a', '#2f9148', '#1a6b3e', '#0f4a33'], SAND = ['#ffe2a0', '#f2b866', '#d48a42', '#a4602f', '#6e3d24'], SEA = ['#d9f6ff', '#86d0f2', '#3f9fdc', '#2170bd', '#174a92', '#123268'];
const WHITE = ['#ffffff', '#eef4ff', '#cfe0f8', '#a9c3ea', '#8098cc'], STONE = ['#fff0cf', '#ecd3a2', '#cfa873', '#9f7850'], HILLS = ['#b7a0dc', '#7f78c4', '#4f62a8', '#33507f'];

const wavy = (y, high, throws, wide = 260) => { const [p, q, k] = [throws() * 6.3, throws() * 6.3, 0.7 + throws() * 0.6]; return (x) => y + high * (Math.sin(x / (wide * k) + p) + 0.45 * Math.sin(x / (wide * 0.42) + q)); };
// From a far line to a near one in `rows` rows, each deeper than the one behind it.
function ground(b, top, colors, throws, { rows = 4, long = 110, foot = () => H + 12, slant = 0.5, lead = 2.2, pick }) {
  const at = (k) => (x) => { const e = (k / rows) ** 1.35; return top(x) + (foot(x) - top(x)) * e + (k && k < rows ? 7 * Math.sin(x / 90 + k * 2.1) : 0); };
  for (let k = 0; k < rows; k++) b.lay(strip(at(k), at(k + 1), throws, long * (0.7 + k * 0.22), (x, y) => (pick ? pick(x, k / (rows - 1 || 1)) : shade(along(colors, k / rows + throws() * 0.3), (throws() - 0.5) * 0.06)), slant), lead);
}

function peaks(b, y, high, colors, throws, n, snow) {
  const tops = Array.from({ length: n }, (_, i) => [((i + 0.5 + (throws() - 0.5) * 0.5) * W) / n, y - high * (0.6 + throws() * 0.5), (W / n) * (0.75 + throws() * 0.25)]);
  for (const [x, t, w] of tops.sort((p, q) => p[1] - q[1])) {
    const base = y + 60, cell = (a, b1, c, shadeBy) => [shade(along(colors, c), shadeBy), poly([[x, t], ...a, ...b1])], cells = [], cuts = 5;
    const foot = Array.from({ length: cuts + 1 }, (_, i) => [x - w + (2 * w * (i + (i % cuts ? (throws() - 0.5) * 0.5 : 0))) / cuts, base]);
    for (let i = 0; i < cuts; i++) {
      const lit = i < cuts / 2 - 0.5, e = 0.42 + throws() * 0.16, [p, q] = [foot[i], foot[i + 1]].map(([u]) => [x + (u - x) * e, t + (base - t) * e]);
      cells.push(cell([p], [q], lit ? 0.15 : 0.6, (throws() - 0.5) * 0.06), [shade(along(colors, lit ? 0.3 : 0.85), (throws() - 0.5) * 0.06), poly([p, foot[i], foot[i + 1], q])]);
    }
    b.lay(cells, 2);
    if (snow) { const k = 0.3, u = w * k, v = (base - t) * k; b.draw([['#ffffff', poly([[x, t], [x - u, t + v], [x - u * 0.5, t + v * 0.75], [x - u * 0.15, t + v * 1.15], [x + u * 0.2, t + v * 0.7], [x + u * 0.6, t + v * 1.1], [x + u, t + v]])]], 2); }
  }
}

function clouds(b, y, colors, throws, rows = 5) {
  for (let k = 0; k < rows; k++) {
    const list = [], base = y + k * 46;
    for (let x = -40 - throws() * 60; x < W + 60;) {
      const r = 40 + throws() * 34, n = 5;
      const pts = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI + (i * Math.PI) / n; return [x + r + r * 1.15 * Math.cos(a), base + r * 0.9 * Math.sin(a)]; });
      const c = shade(along(colors, (k / rows) * 0.8 + throws() * 0.25), 0);
      list.push([c, `M${pts[0].map(r0).join(' ')}${pts.slice(1).map((p) => `A${r0(r * 0.42)} ${r0(r * 0.42)} 0 0 1 ${p.map(r0).join(' ')}`).join('')}L${r0(x + r * 2.1)} ${H + 9}H${r0(x - 2)}Z`]);
      x += r * (1.25 + throws() * 0.35);
    }
    b.draw(throws() < 0.5 ? list : list.reverse(), 2.2);
  }
}

function waves(b, y, colors, throws, { rows = 5, foot = H + 12 } = {}) {
  const crest = (k) => { const e = (k / rows) ** 1.3, Y = y + (foot - y) * e, a = k ? 4 + k * 3 : 0, long = 30 + k * 16, p = throws() * 6.3; return (x) => Y - a * Math.abs(Math.sin(x / long + p)) + a * 0.5; };
  const lines = Array.from({ length: rows + 1 }, (_, k) => crest(k));
  for (let k = 0; k < rows; k++) b.lay(strip(lines[k], lines[k + 1], throws, 70 + k * 34, () => shade(along(colors, 0.12 + (k / rows) * 0.75 + (throws() - 0.5) * 0.3), (throws() - 0.5) * 0.06), 0.9), 2);
}

function cloth(b, y, hem, throws) { // a long table under a linen cloth
  const top = () => y - 22, edge = (x) => y + 16 + 3 * Math.sin(x / 40), low = (x) => 566 + 8 * Math.sin(x / 31), band = (x) => low(x) + 20;
  b.lay(strip(top, edge, throws, 120, () => shade('#fff6e2', (throws() - 0.7) * 0.06), 0.8), 2.2);
  let i = 0;
  b.lay(strip(edge, low, throws, 44, () => ['#f6ecd6', '#d9cbb4', '#fffaf0', '#c4b6a6', '#ece0ca'][i++ % 5], 0.35), 2);
  b.lay(strip(low, band, throws, 30, () => hem[i++ % hem.length], 0), 2);
  b.lay(strip(band, () => H + 12, throws, 70, () => shade('#5a3320', (throws() - 0.5) * 0.1), 0.1), 2);
}

function town(b, base, from, to, throws, mood, big = 1) { // walls, towers and domes along the line of a hill
  const lit = ['night', 'dusk', 'storm'].includes(mood), list = [], [t, e] = tint[mood], win = lit ? '#ffd660' : '#5a4a86';
  for (let x = from; x < to;) {
    const w = (26 + throws() * 34) * big, h = (34 + throws() * 62) * big, y = base((x + w / 2)) + 14, kind = Math.floor(throws() * 5), c = blend(along(STONE, throws() * 0.8), t, e);
    const X = r0(x), U = r0(w), Y = r0(y), V = r0(y - h), m = r0(x + w / 2);
    if (kind === 0) list.push([blend('#e9b64a', t, e), `M${X + 3} ${V + 2}A${r0(w / 2 - 3)} ${r0(w / 2 - 3)} 0 0 1 ${X + U - 3} ${V + 2}Z`]);
    if (kind === 1) list.push([blend('#c8452e', t, e), `M${X - 3} ${V + 1}L${m} ${r0(V - w * 0.8)}L${X + U + 3} ${V + 1}Z`]);
    list.push([c, kind === 2 ? `M${X} ${Y}V${V - 7}h${r0(U / 5)}v7h${r0(U / 5)}v-7h${r0(U / 5)}v7h${r0(U / 5)}v-7H${X + U}V${Y}Z` : `M${X} ${Y}V${V}H${X + U}V${Y}Z`]);
    for (let k = V + 12 * big; k < Y - 30; k += 24 * big) list.push([throws() < 0.7 ? win : shade(c, -0.15), `M${r0(m - 4 * big)} ${r0(k + 12 * big)}v${r0(-7 * big)}a${r0(4 * big)} ${r0(4 * big)} 0 0 1 ${r0(8 * big)} 0v${r0(7 * big)}z`]);
    x += w * (0.86 + throws() * 0.2);
  }
  b.draw(list, 1.6);
}

/* ---------- what grows and stands on it ---------- */

const move = (s, x, y, k, a = 0) => `<g transform="translate(${r0(x)} ${r0(y)})${a ? ` rotate(${r0(a)})` : ''} scale(${Math.round(k * 100) / 100})" stroke-width="${n1(2 / k)}">${s}</g>`;
const made = (b, list) => list.map(([c, d]) => `<path fill="${c === '|' ? 'none' : b.fill(c)}" d="${d}"/>`).join('');
const trees = {
  cypress: (c) => [[c('#6b4426'), 'M-3 0V-16H3V0Z'], [c('#1f7a46'), 'M0-112C14-84 19-46 13-16C6-9 0-8 0-8Z'], [c('#4aa657'), 'M0-112C-14-84-19-46-13-16C-6-9 0-8 0-8Z'], ['|', 'M-12-34L0-46L13-36M-13-58L0-70L12-60']],
  olive: (c) => [[c('#7a5230'), 'M-7 0C-2-16-8-26-16-36L-9-38L0-26L8-42L14-38C6-26 2-14 8 0Z'], [c('#7fae62'), cloud(-17, -50, 19)], [c('#4f8f5a'), cloud(17, -54, 20)], [c('#a5cc7c'), cloud(0, -70, 19)]],
  palm: (c) => [[c('#8a5a30'), 'M-4 0C0-30 2-50-2-78L4-78C8-50 6-28 5 0Z'], ...[-100, -62, -20, 20, 62, 100].map((a, i) => [c(i % 2 ? '#2f8f4c' : '#62b255'), petal(1, -78, 46, 9, a)])],
  bare: (c) => [[c('#5b3a2c'), 'M-5 0C-2-20-4-34-5-44L-24-66L-19-68L-4-54L-3-82L2-82L3-56L17-72L21-69L5-44C4-30 3-16 7 0Z']],
  pine: (c) => [[c('#6b4426'), 'M-4 0V-16H4V0Z'], [c('#1f6b4a'), 'M0-62L30-12H-30Z'], [c('#2f8656'), 'M0-84L23-38H-23Z'], [c('#4aa068'), 'M0-106L16-64H-16Z']],
};
const blooms = { advent: ['rose', '#ffb9cb'], christmas: ['rose', '#ff5364'], epiphany: ['daisy', '#ffe07a'], lent: ['rose', '#b98af0'], holyweek: ['rose', '#ff5a68'], easter: ['lily', '#ffffff'], pentecost: ['tulip', '#ff7a2b'], ordinary: ['daisy', '#ffffff'] };
function flower(kind, color, c) {
  const head = kind === 'lily' ? [-58, 0, 58].map((a) => [color, petal(0, -44, 26, 9, a)]).concat([-29, 29].map((a) => [shade(color, -0.08), petal(0, -44, 24, 8, a)]), [['#ffc23a', star(5, 0, -48, 7, 3)]])
    : kind === 'tulip' ? [[shade(color, -0.1), 'M-12-60C-14-44-8-36 0-36C8-36 14-44 12-60L5-50L0-64L-5-50Z'], [color, 'M0-64C-7-54-7-40 0-36C7-40 7-54 0-64Z']]
      : [0, 60, 120, 180, 240, 300].map((a) => [kind === 'rose' ? shade(color, a % 120 ? -0.05 : 0) : color, petal(0, -50, 16, kind === 'rose' ? 9 : 6, a)]).concat([['#ffc23a', star(8, 0, -50, 6, 5)]]);
  return [[c('#2f8f4c'), 'M-1.500 0C-3-18 2-28-1.500-44H1.500C4-28 0-16 2 0Z'], [c('#57b457'), petal(0, -6, 26, 6, -42)], [c('#3a9a50'), petal(0, -12, 24, 6, 46)], ...head];
}
const SHEEP = [['#3a2632', 'M-14-2V-14H-9V-2ZM8-2V-14H13V-2Z'], ['#fffaf0', cloud(0, -24, 20)], ['#3a2632', 'M12-32C20-38 30-32 29-24C27-18 17-18 12-24Z']];

/* ---------- what belongs around each picture ---------- */

// mood: the light of the day; cut: how the sky is cut; land: what lies below; also: what else is there.
// foot: where the picture touches the ground, in its own measure; without it the picture hangs in the sky.
// tall: how large it is. own: pieces for here, where the ones of the pane end at its round edge.
const anywhere = { mood: 'day', cut: 'rings', land: 'hills', tall: 3.5 };
const country = {
  cup: { mood: 'lamp', cut: 'panes', land: 'table', foot: 24, tall: 3.7 },
  heart: { mood: 'night', cut: 'swirl', land: 'sea', tall: 3.6 },
  hands: { airy: true, slim: true, mood: 'dawn', cut: 'rays', land: 'hills', foot: 48, tall: 3.5, also: 'trees' },
  palm: { airy: true, mood: 'night', cut: 'rays', land: 'clouds', foot: 40, tall: 3.6, also: 'stars' },
  crown: { airy: true, mood: 'glory', cut: 'rays', land: 'clouds', tall: 3.8 },
  ladder: { slim: true, mood: 'dusk', cut: 'rays', land: 'peaks', foot: 46, tall: 4.1, also: 'stars' },
  crosses: { mood: 'dusk', cut: 'wind', land: 'mound', foot: 26, tall: 4.6, also: 'city', own: [['y0', 'M-3.8,-38H3.8V-24.8H18V-17.2H3.8V28H-3.8V-17.2H-18V-24.8H-3.8Z']], sides: [['n1', 'M-2.4,-9H2.4V-3.4H9V1.4H2.4V28H-2.4V1.4H-9V-3.4H-2.4Z']] },
  tomb: { mood: 'dawn', cut: 'rays', land: 'garden', foot: 30, tall: 3.8, also: 'trees flowers' },
  lily: { slim: true, mood: 'dawn', cut: 'rings', land: 'garden', foot: 46, tall: 3.7, also: 'trees flowers' },
  book: { airy: true, mood: 'glory', cut: 'rays', land: 'hills', foot: 40, tall: 3.5, also: 'veil' },
  river: { drop: /^M-6,13/, mood: 'dawn', cut: 'air', land: 'river', foot: 6, tall: 3.8, also: 'trees' },
  tree: { mood: 'day', cut: 'swirl', land: 'seasons', foot: 41, tall: 4, also: 'trees' },
  hourglass: { mood: 'night', cut: 'rings', land: 'dunes', foot: 41, tall: 3.6, also: 'stars' },
  fountain: { mood: 'day', cut: 'rings', land: 'garden', foot: 42, tall: 3.9, also: 'trees flowers stream' },
  scroll: { airy: true, mood: 'lamp', cut: 'panes', land: 'table', foot: 42, tall: 3.5 },
  tower: { mood: 'storm', cut: 'wind', land: 'sea', foot: 40, tall: 4, also: 'city' },
  bush: { mood: 'night', cut: 'swirl', land: 'dunes', foot: 48, tall: 3.5, also: 'peaks' },
  helmet: { mood: 'storm', cut: 'rays', land: 'hills', tall: 3.4, also: 'city' },
  wave: { mood: 'night', always: true, cut: 'even', land: 'sea', tall: 3.15 },
  watch: { mood: 'night', cut: 'rays', land: 'hills', foot: 36, tall: 3.5, also: 'stars sheep town' },
  home: { mood: 'dusk', cut: 'air', land: 'hills', foot: 15, tall: 4, also: 'stars road trees' },
  lines: { mood: 'night', cut: 'even', land: 'none', tall: 4.4, also: 'stars' },
  chirho: { mood: 'glory', cut: 'even', land: 'vines', tall: 3.6 },
  gate: { mood: 'dawn', cut: 'rings', land: 'garden', foot: 42, tall: 4.1, also: 'road trees flowers', own: [
    ['y1', disc(0, 2, 13)], ['n1~4.5', 'M0,30L0,0'], ['g1', cloud(0, -10, 16)], ['r1', disc(-7, -8, 2.8)], ['r1', disc(6, -14, 2.8)], ['r1', disc(4, -3, 2.8)], ['r1', disc(-4, -18, 2.8)],
    ['n1', 'M-26,-6L-16,0L-16,48L-26,42Z'], ['n1', 'M26,-6L16,0L16,48L26,42Z'], ['|', 'M-21,-3L-21,45M21,-3L21,45'],
    ['w2', 'M-38,42V-6A38 38 0 0 1 38,-6V42H26V-6A26 26 0 0 0 -26,-6V42Z'], ['|', 'M-38,26H-26M-38,10H-26M-38,-6H-26M-34,-22L-24,-16M-24,-35L-17,-26M-9,-43L-7,-31M9,-43L7,-31M24,-35L17,-26M34,-22L24,-16M38,-6H26M38,10H26M38,26H26']] },
  star: { drop: /^M(-7|18),3/, mood: 'night', cut: 'rays', land: 'dunes', tall: 3.9, also: 'town stars palms' },
  candle: { slim: true, mood: 'night', cut: 'panes', land: 'table', foot: 41, tall: 3.7 },
  dove: { mood: 'glory', cut: 'rays', land: 'sea', tall: 3.5 },
  lion: { mood: 'day', cut: 'rings', land: 'dunes', tall: 3.4, also: 'palms' },
  fish: { mood: 'day', cut: 'air', land: 'sea', tall: 3.6, foot: 10 },
  boat: { mood: 'storm', cut: 'wind', land: 'sea', foot: 27, tall: 4.1 },
  bread: { mood: 'day', cut: 'rays', land: 'field', tall: 3.5 },
  vine: { mood: 'day', cut: 'rings', land: 'vines', tall: 3.4 },
  anchor: { slim: true, mood: 'dawn', cut: 'air', land: 'sea', tall: 3.4 },
  key: { mood: 'glory', cut: 'rings', land: 'clouds', tall: 3.4, also: 'city' },
  crook: { slim: true, mood: 'day', cut: 'air', land: 'hills', foot: 40, tall: 3.8, also: 'sheep trees stream' },
  mountain: { mood: 'dawn', cut: 'rays', land: 'peaks', foot: 34, tall: 4.4, also: 'trees' },
  rainbow: { mood: 'storm', cut: 'even', land: 'sea', foot: 22, tall: 4.2 },
  shield: { mood: 'storm', cut: 'rays', land: 'hills', tall: 3.5, also: 'city' },
  harp: { mood: 'night', cut: 'swirl', land: 'hills', foot: 42, tall: 3.5, also: 'stars trees' },
  tablets: { mood: 'storm', cut: 'wind', land: 'peaks', foot: 42, tall: 3.5 },
  jar: { mood: 'day', cut: 'rings', land: 'dunes', foot: 38, tall: 3.5, also: 'palms' },
  thorns: { mood: 'dusk', cut: 'swirl', land: 'mound', tall: 3.1, also: 'city' },
  trumpet: { mood: 'glory', cut: 'rays', land: 'clouds', tall: 3.5 },
  sprout: { mood: 'dawn', cut: 'rings', land: 'field', foot: 22, tall: 3.9 },
  sheath: { mood: 'night', cut: 'rays', land: 'garden', tall: 3.5, also: 'trees flowers stars', wood: ['olive'] },
  rings: { mood: 'dawn', cut: 'rings', land: 'garden', tall: 3.4, also: 'trees flowers' },
  apple: { mood: 'dusk', cut: 'swirl', land: 'garden', tall: 3.4, also: 'trees flowers' },
  scales: { mood: 'day', cut: 'air', land: 'hills', foot: 42, tall: 3.5, also: 'city' },
  door: { mood: 'dawn', cut: 'rays', land: 'garden', foot: 44, tall: 3.9, also: 'road trees flowers' },
  flame: { mood: 'night', cut: 'swirl', land: 'hills', tall: 3.4, also: 'stars' },
  manger: { mood: 'night', cut: 'rays', land: 'hills', foot: 34, tall: 3.8, also: 'stars sheep town' },
};
// The words that tell what hour it is in a homily.
const hours = { dawn: /\b(morning|dawn|sunrise|daybreak|risen|awake)\b/gi, night: /\b(night|midnight|darkness|stars?|dark)\b/gi, storm: /\b(storm|tempest|wrath|battle|war|thunder)\b/gi, dusk: /\b(evening|sunset|dusk|blood)\b/gi, day: /\b(day|sun|noon|summer|joy)\b/gi, glory: /\b(glory|heaven|throne|light)\b/gi };

/* ---------- the stone ---------- */

const shapes = [
  // three pointed lights, the middle one taller
  () => [[22, 268, 120], [292, 608, 14], [632, 878, 120]].map(([a, b, y]) => pointed(a, b, y)),
  // three round-headed lights, as in the oldest churches
  () => [[22, 268, 96], [292, 608, 20], [632, 878, 96]].map(([a, b, y]) => rounded(a, b, y)),
  // five narrow lights under one rising line
  () => [[20, 168, 190], [186, 334, 100], [352, 548, 14], [566, 714, 100], [732, 880, 190]].map(([a, b, y]) => pointed(a, b, y)),
  // a great arch with two small round lights above its shoulders
  () => [pointed(22, 228, 210), pointed(250, 650, 14, 0.9), pointed(672, 878, 210), eye(126, 128, 62), eye(774, 128, 62)],
];
const FLOOR = 618;
function pointed(a, b, y, steep = 1.12) { const w = b - a, r = w * steep, spring = y + Math.sqrt(r * r - (r - w / 2) ** 2); return { a, b, top: y, point: true, d: `M${a} ${FLOOR}V${r0(spring)}A${r0(r)} ${r0(r)} 0 0 1 ${(a + b) / 2} ${y}A${r0(r)} ${r0(r)} 0 0 1 ${b} ${r0(spring)}V${FLOOR}Z`, around: r0(2 * (FLOOR - spring) + w + 2 * r * Math.acos((r - w / 2) / r)) }; }
function rounded(a, b, y) { const r = (b - a) / 2; return { a, b, top: y, d: `M${a} ${FLOOR}V${y + r}A${r} ${r} 0 0 1 ${b} ${y + r}V${FLOOR}Z`, around: r0(2 * (FLOOR - y - r) + b - a + Math.PI * r) }; }
function eye(x, y, r) { return { a: x - r, b: x + r, eye: [x, y, r], d: `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`, around: r0(2 * Math.PI * r) }; }

/* ---------- the window ---------- */

// What else the homily speaks of, for the side lights: the things its text names most often, its headings twice over.
const kin = [['tomb', 'crosses', 'thorns'], ['gate', 'lily', 'sprout', 'apple'], ['watch', 'crook'], ['manger', 'star'], ['river', 'boat', 'fish', 'fountain'], ['candle', 'flame'], ['helmet', 'shield', 'sheath'], ['book', 'scroll'], ['book', 'tablets'], ['tree', 'vine'], ['door', 'key']];
// How often words like these turn up in any homily: only what goes beyond that counts.
const usual = { crown: 4, chirho: 5, book: 2.5, heart: 2.5, hands: 2, watch: 2, apple: 7, wave: 5, scales: 2, helmet: 3, bush: 3, lines: 4, hourglass: 2, palm: 1.5, home: 1.5, scroll: 2, dove: 1.5, tree: 1.5 };
function beside(h) {
  const said = spoken(h), found = Object.fromEntries(Object.keys(said).map((k) => [k, said[k] - (usual[k] || 0)])), out = [];
  for (const k of Object.keys(found).sort((a, b) => found[b] - found[a])) {
    if (k === h.picture || found[k] < 1.5 || kin.some((set) => set.includes(k) && [h.picture, ...out].some((o) => set.includes(o)))) continue;
    if (out.push(k) === 2) break;
  }
  const filler = { table: ['candle', 'bread'], clouds: ['dove', 'star'] }[(country[h.picture] || anywhere).land] || [];
  return [...out, ...filler.filter((k) => !out.includes(k))].slice(0, 2);
}
// The picture without the ground and the walls that end at the round edge of its pane.
const free = (name) => (country[name]?.own || pictures[name].pieces.filter(([, d]) => !/A50 50/.test(d) && !country[name]?.drop?.test(d)));
function stand(b, name, season, x, y, k, pieces = free(name)) {
  const own = country[name] || anywhere, lead = n1(2.9 / k);
  const s = pieces.map(([code, d]) => {
    if (code === '|') return `<path fill="none" d="${d}"/>`;
    const color = b.fill(sheet(code, season)), wide = parseFloat(code.split('~')[1]);
    if (wide) return `${code.endsWith('.') ? '' : `<path class="strip" d="${d}" stroke-width="${n1(wide + 2 * lead)}"/>`}<path class="strip" d="${d}" stroke="${color}" stroke-width="${wide}"/>`;
    return `<path d="${d}" fill="${color}"${code[2] === '.' ? ' stroke="none"' : ''}/>`;
  }).join('');
  b.raw(`<g transform="translate(${r0(x)} ${r0(own.foot === undefined ? y : y - own.foot * k)}) scale(${n1(k)})" stroke-width="${lead}">${s}</g>`);
}

export function scene(h) {
  const throws = dice(seed(`window ${h.stem}`)), set = { ...anywhere, ...country[h.picture] }, has = (w) => (set.also || '').includes(w), season = h.season;
  const size = Math.max(300, h.body.split(/\s+/).length), said = Object.fromEntries(Object.entries(hours).map(([k, word]) => [k, ((h.body.match(word) || []).length * 1000) / size]));
  said[set.mood] = (said[set.mood] || 0) + (set.always ? 99 : h.cut ? 1 : 7); // a picture that is used again gets another hour of the day
  const mood = set.cut === 'panes' ? set.mood : Object.keys(said).sort((a, c) => said[c] - said[a])[0];
  const id = `s${seed(h.stem).toString(36)}`, b = board(id, throws), [ambient, much] = tint[mood], c = (color) => blend(color, ambient, much), run = (list) => list.map(c);
  const wide = shapes.filter((_, i) => i !== 2 || set.slim), lights = wide[Math.floor(throws() * wide.length)](), sides = lights.filter((l) => !l.eye && l.a !== lights.find((m) => m.a < 450 && m.b > 450).a);

  const floats = set.foot === undefined, [fx, fy] = pictures[h.picture].from || [0, 0], low = FOOT + (set.land === 'table' ? -4 : 0);
  const y0 = floats ? 292 : low - set.foot * set.tall, sun = [450 + fx * set.tall, clamp(y0 + fy * set.tall, 110, 400)], sky = skies[mood];
  b.lay(set.cut === 'rays' ? around(sun, sky, throws, { rays: 26 + 2 * Math.floor(throws() * 5), first: 46, grow: 1.35, wild: 0.35 })
    : set.cut === 'swirl' ? around(sun, sky, throws, { swirl: (throws() < 0.5 ? -1 : 1) * 0.85, size: 64, wild: 0.5 })
      : set.cut === 'even' ? around(sun, sky, throws, { end: set.land === 'none' ? H + 20 : undefined, first: 40, grow: 1, size: 54, wild: 0.03 })
        : set.cut === 'wind' ? layers(sun, sky, throws, { high: 46, deep: 42 })
          : set.cut === 'air' ? layers(sun, sky, throws, { high: 12, deep: 40, long: 150 })
            : set.cut === 'panes' ? panes(sun, sky, throws) : around(sun, sky, throws, { size: 62 }), 1.9);

  if (set.cut === 'rays') b.draw([['#fffbe0', disc(r0(sun[0]), r0(sun[1]), 24)]], 1.9); // where the cuts would all run into one
  const taken = [[450, y0, set.tall * 50]];
  if (has('stars') || mood === 'night' && set.cut !== 'panes') b.draw(stars(throws, 16, taken), 1.6);

  // far country
  const near = wavy(446, 14, throws), farther = wavy(408, 20, throws, 190);
  const soft = (colors) => run(colors).map((x) => blend(x, along(sky, 0.55), 0.35));
  const green = mood === 'dusk' || mood === 'storm' ? GREEN.slice(1) : GREEN;
  if (has('peaks') || set.land === 'peaks') peaks(b, 420, 210, soft(has('peaks') ? SAND : HILLS), throws, 5, set.land === 'peaks');
  if (['hills', 'garden', 'field', 'vines', 'mound', 'river', 'seasons'].includes(set.land)) ground(b, farther, soft(set.land === 'mound' ? SAND.slice(1) : HILLS.concat(GREEN.slice(3))), throws, { rows: 2, long: 120, foot: (x) => farther(x) + 170 });
  const home = has('city') || has('town');
  if (home && set.land !== 'sea') { town(b, farther, -10, has('town') ? 250 : 270, throws, mood, has('town') ? 0.6 : 0.85); if (!has('town')) town(b, farther, 640, W + 10, throws, mood, 0.85); }

  const spots = (n, from, to, gap = 190) => { const out = []; for (let k = 0; out.length < n && k < 90; k++) { const x = 20 + throws() * (W - 40), y = from + throws() * (to - from); if (Math.abs(x - 450) > gap && out.every(([a]) => Math.abs(a - x) > 46)) out.push([x, y]); } return out.sort((p, q) => p[1] - q[1]); };
  const within = (n, from, to, gap) => spots(60, from, to, gap).filter(([x]) => lights.some((l) => !l.eye && x > l.a + 42 && x < l.b - 42)).slice(0, n); // whole, clear of the stone
  const grove = (kinds, n, line, k) => { for (const [x, dy] of spots(n, 0, 16)) b.raw(move(made(b, trees[kinds[Math.floor(throws() * kinds.length)]](c)), x, line(x) + 12 + dy, k * (0.85 + throws() * 0.35))); };
  const wood = set.wood || (season === 'christmas' || season === 'advent' ? ['pine', 'cypress', 'bare'] : set.land === 'mound' ? ['bare', 'olive'] : ['cypress', 'olive', 'olive']);

  if (set.land === 'river') {
    ground(b, near, run(green), throws, { rows: 2, foot: (x) => near(x) + 44 });
    if (has('trees')) grove(wood, 7, near, 0.8);
  }
  if (set.land === 'hills' || set.land === 'garden') { if (has('trees')) grove(wood, 4, farther, 0.55); ground(b, near, run(green), throws, { rows: 4 }); if (has('trees')) grove(wood, 5, near, 1.15); }
  if (set.land === 'seasons') {
    const year = ['#ffc4d2', '#a6dc74', '#4fae4c', '#8fb63a', '#f2b13a', '#d9662a', '#c9d8ee', '#ffffff'];
    ground(b, near, GREEN, throws, { rows: 4, pick: (x, k) => shade(along(year, x / W + (throws() - 0.5) * 0.1), -k * 0.12 + (throws() - 0.5) * 0.05) });
    for (const [x, dy] of spots(6, 0, 30)) b.raw(move(made(b, trees[x < 230 ? 'olive' : x < 450 ? 'cypress' : x < 690 ? 'olive' : 'bare'](x < 230 ? (o) => (/^#[7a4]/.test(o) && o !== '#7a5230' ? '#ffb3c6' : o) : x > 450 ? (o) => (/^#[7a4]/.test(o) && o !== '#7a5230' ? '#ef8a30' : o) : (o) => o)), x, near(x) + 12 + dy, 1.1));
  }
  if (set.land === 'mound') { const hill = (x) => 474 + ((x - 450) / 330) ** 2 * 64 + 6 * Math.sin(x / 50); ground(b, hill, run(['#b06a3c', '#8a4a30', '#6b3428', '#4a2426', '#351a24']), throws, { rows: 4, long: 90 }); }
  if (set.land === 'dunes') { for (let k = 0; k < 3; k++) { const line = wavy(424 + k * 52, 22, throws, 170); ground(b, line, run(SAND).slice(k ? 1 : 0), throws, { rows: k > 1 ? 3 : 1, long: 150, foot: k > 1 ? undefined : (x) => line(x) + 110, slant: 1.2 }); if (!k && has('palms')) grove(['palm'], 4, line, 1.1); if (!k && has('town')) town(b, line, 620, W, throws, mood, 0.7); } }
  if (set.land === 'field') { ground(b, near, run(['#ffe48a', '#f7c044', '#e09a2c', '#b8741f', '#8a5218']), throws, { rows: 5, long: 46, slant: 0.9 }); }
  if (set.land === 'vines') { ground(b, near, run(GREEN), throws, { rows: 5, long: 60, slant: 0.1 }); }
  if (set.land === 'peaks') ground(b, wavy(456, 12, throws), run(green), throws, { rows: 3 });
  if (set.land === 'clouds') clouds(b, 420, mood === 'night' ? WHITE.slice(1) : WHITE, throws);
  if (set.land === 'table') cloth(b, low, glass[season], throws);
  if (set.land === 'sea') { if (home) town(b, () => 420, -10, W, throws, mood, 0.7); waves(b, 424, run(SEA), throws); }

  if (has('road')) { // from the front of the window to the picture
    const bend = throws() < 0.5 ? 130 : -130, way = (k) => 450 + bend * Math.sin(k * 3.4) * (1 - k), rows = 9, list = [];
    for (let i = 0; i < rows; i++) { const [p, q] = [i / rows, (i + 1) / rows], [y1, y2] = [p, q].map((k) => H + 10 - (H + 10 - low + 4) * k), [w1, w2] = [p, q].map((k) => 74 * (1 - k) ** 1.2 + 20); list.push([shade(c('#ffe0a0'), (throws() - 0.6) * 0.14), poly([[way(p) - w1, y1], [way(q) - w2, y2], [way(q) + w2, y2], [way(p) + w1, y1]])]); }
    b.lay(list, 2.2);
  }

  // what else it speaks of
  const other = has('veil') ? [] : set.sides ? [h.picture, h.picture] : beside(h), places = [sides.filter((l) => l.b < 450).at(-1), sides.find((l) => l.a > 450)];
  other.forEach((name, i) => {
    const l = places[i], hang = Math.max(300, l.top + 140), k = set.sides ? 4 : Math.min(2.5, (l.b - l.a) / 96), own = country[name] || anywhere;
    stand(b, name, season, (l.a + l.b) / 2, own.foot === undefined || own.airy ? hang + (own.foot || 0) * k : set.land === 'table' ? low : low + (set.sides ? 34 : 24), k, set.sides);
  });
  stand(b, h.picture, season, 450, floats ? y0 : low, set.tall);

  // in front
  if (set.land === 'river') waves(b, low + 4, run(SEA), throws, { rows: 5 });
  if (set.land === 'clouds' && !floats) clouds(b, low + 28, WHITE, throws, 4);
  if (set.land === 'sea' && !floats) waves(b, low, run(SEA), throws, { rows: 4 });
  if (has('stream')) waves(b, 572, run(SEA), throws, { rows: 2 });
  if (has('sheep')) for (const [x, y] of within(5, 530, 585, 130)) b.raw(move(made(b, SHEEP.map(([k, d]) => [blend(k, ambient, much / 2), d])), x, y, 0.9 + (y - 520) / 160));
  if (has('flowers')) { const [kind, color] = blooms[season]; for (const [x, y] of within(9, 556, 600, 95)) b.raw(move(made(b, flower(kind, c(color), c)), x, y, 1 + throws() * 0.35)); }
  if (set.land === 'field') for (let x = 12; x < W; x += 17 + throws() * 16) b.raw(move(made(b, [[c('#c98a22'), 'M-1.500 0L-1-50H1L1.500 0Z'], ...[0, 1, 2].flatMap((k) => [[c('#ffd659'), petal(0, -40 - k * 11, 15, 4, -34)], [c('#f0b437'), petal(0, -40 - k * 11, 15, 4, 34)]]), [c('#ffe48a'), petal(0, -70, 16, 4, 0)]]), x, 632, 1 + throws() * 0.5));
  if (has('veil')) for (const k of [-1, 1]) b.draw([0, 1, 2, 3].map((i) => { const x = (e) => r0(450 + k * (450 - e)), a = i * 52, z = 52; return [['#e8324a', '#b3152f', '#d3243e', '#8f1230'][i], `M${x(a + 20)} 0C${x(a + 26)} 220 ${x(a * 0.7 + 10)} 420 ${x(a * 0.42)} ${H + 8}L${x((a + z) * 0.42)} ${H + 8}C${x((a + z) * 0.7 + 10)} 420 ${x(a + z + 26)} 220 ${x(a + z + 20)} 0Z`]; }), 2.4);

  for (const { eye: round } of lights) { // a rose of its own in every small round light
    if (!round) continue;
    const [x, y, r] = round, long = r * 0.66, n = 6, petals = (k, color, wide) => Array.from({ length: n }, (_, i) => [color, petal(x, y, r0(long * k), r0(long * wide), (i * 360) / n + (k < 1 ? 30 : 0))]);
    b.draw([...petals(0.95, glass[season][1], 0.26), ...petals(1, glass[season][2], 0.3), ['#f6c445', disc(x, y, 9)]], 2);
  }

  // the stone, and a band of the season's color along the inside of every light
  const [deep, mid, pale] = glass[season];
  const all = lights.map((l) => l.d).join(''), band = (wide, color, more = '') => lights.map((l) => { const n = r0(l.around / 26) * 2; return `<path d="${l.d}" stroke="${color}" stroke-width="${wide}"${more && ` pathLength="${n * 10}" stroke-dasharray="${more}"`}/>`; }).join('');
  return `<figure class="scene" aria-hidden="true"><svg viewBox="0 0 ${W} ${H}"><defs>${b.defs()}<clipPath id="${id}-c"><path d="${all}"/></clipPath><radialGradient id="${id}-l" gradientUnits="userSpaceOnUse" cx="${r0(sun[0])}" cy="${r0(sun[1])}" r="470"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".35" stop-color="#fff" stop-opacity=".16"/><stop offset=".7" stop-color="#1a1040" stop-opacity=".08"/><stop offset="1" stop-color="#120a30" stop-opacity=".42"/></radialGradient></defs>
<path class="stone" d="${all}"/><g clip-path="url(#${id}-c)"><g stroke="${LEAD}" stroke-linejoin="round">${b.html()}</g><path class="day" d="M0 0H${W}V${H}H0Z" fill="url(#${id}-l)"/><g fill="none">${band(40, '#120a30')}${band(34, mid)}${band(34, deep, '10 10')}${band(34, LEAD, '.9 9.1')}${band(9, LEAD)}</g><g fill="${pale}" stroke="${LEAD}" stroke-width="2.2">${lights.map((l) => (l.eye ? '' : `<path d="M${l.a + 2} ${FLOOR - 19}h17v17h-17zM${l.b - 19} ${FLOOR - 19}h17v17h-17z"/>`) + (l.point ? `<path d="M${(l.a + l.b) / 2} ${l.top + 2}l11 13l-11 13l-11 -13z"/>` : '')).join('')}</g></g></svg></figure>`.replace(/(\d)\.500\b/g, '$1.5');
}
