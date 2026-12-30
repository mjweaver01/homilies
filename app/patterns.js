// The pattern in the middle of each homily's glass. Two homilies in the color of one season never have the
// same one, until every pattern of that color is taken.
const seed = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const n2 = (n) => String(Math.round(n * 100) / 100);

const points = (list) => `M${list.map(([r, deg]) => { const a = (deg * Math.PI) / 180; return `${n2(r * Math.sin(a))},${n2(r * Math.cos(a))}`; }).join('L')}Z`;
const star = (tips, out, dip) => points(Array.from({ length: tips * 2 }, (_, i) => [i % 2 ? dip : out, (i * 180) / tips]));
const disc = (x, y, r) => `M${n2(x - r)},${y}A${r} ${r} 0 1 1 ${n2(x + r)},${y}A${r} ${r} 0 1 1 ${n2(x - r)},${y}Z`;
function foil(leaves, from, r) { // round leaves about the middle, as one outline
  const half = Math.PI / leaves, d = from * Math.cos(half) + Math.sqrt(r * r - (from * Math.sin(half)) ** 2);
  const meet = (i) => `${n2(d * Math.sin((2 * i - 1) * half))},${n2(d * Math.cos((2 * i - 1) * half))}`;
  return `M${meet(0)}${Array.from({ length: leaves }, (_, i) => `A${r} ${r} 0 1 1 ${meet(i + 1)}`).join('')}Z`;
}

// Drawn in a circle of radius 1, x to the right and y toward the head of the pane, which points down at the foot
// of the window: nothing here may mean something else upside down. A homily keeps the number of its pattern, so
// add new ones at the end and never move or take one out.
const LEAD = true;
const motifs = [
  [disc(0, 0, 0.5)],
  ['M-1,0L1,0M0,-1L0,1', LEAD], // quarters
  ['M0,.8L.6,0L0,-.8L-.6,0Z'], // diamond
  [foil(3, 0.38, 0.4)],
  [star(8, 0.9, 0.52)],
  ['M-1,0A1 1 0 0 0 1,0Z'], // half
  [foil(4, 0.42, 0.34)],
  ['M0,0L0,1A1 1 0 0 1 1,0ZM0,0L0,-1A1 1 0 0 1 -1,0Z'], // two quarters
  ['M0,.9A1.05 1.05 0 0 1 0,-.9A1.05 1.05 0 0 1 0,.9Z'], // almond
  ['M0,0L0,1M0,0L.87,-.5M0,0L-.87,-.5', LEAD], // thirds
  [points([[0.78, 0], [0.78, 120], [0.78, 240]])],
  ['M-.94,.33Q-.47,.75 0,.33Q.47,-.09 .94,.33M-.94,-.33Q-.47,.09 0,-.33Q.47,-.75 .94,-.33', LEAD], // waves
  ['M0,.88Q.55,.2 .55,-.2A.55 .55 0 0 1 -.55,-.2Q-.55,.2 0,.88Z'], // drop
  ['M-.24,.76L.24,.76L.24,.24L.76,.24L.76,-.24L.24,-.24L.24,-.76L-.24,-.76L-.24,-.24L-.76,-.24L-.76,.24L-.24,.24Z'], // cross
  ['M-.85,-.05L0,.65L.85,-.05M-.85,-.6L0,.1L.85,-.6', LEAD], // two gables
  [disc(0, 0.45, 0.27) + disc(0.4, -0.25, 0.27) + disc(-0.4, -0.25, 0.27)],
  [star(4, 0.92, 0.3)],
  ['M-.36,.93L-.36,-.93M.36,.93L.36,-.93', LEAD], // bars
  ['M0,-1L0,1M-.87,-.5L.87,.5M-.87,.5L.87,-.5', LEAD], // sixths
];
// Each motif comes in four glasses: the two darker colors either way around, and the light part light or dark.
const COUNT = motifs.length * 4;
export const motif = (pattern) => { const [d, lead] = motifs[(pattern >> 2) % motifs.length]; return { d, lead, flip: pattern & 1, dark: (pattern >> 1) & 1 }; };

// Gives a pattern to every homily that has none, oldest first; one that has a pattern keeps it. The choice starts
// from the file's name and goes to what its season has used least: a new motif, then a new glass for a motif.
export function dress(homilies) {
  const used = {};
  const take = ({ season, pattern }) => { const u = (used[season] ??= { motif: {}, whole: {} }); u.motif[pattern >> 2] = (u.motif[pattern >> 2] || 0) + 1; u.whole[pattern] = (u.whole[pattern] || 0) + 1; };
  for (const h of homilies) if (Number.isInteger(h.pattern)) take(h);
  return homilies.map((h) => {
    if (Number.isInteger(h.pattern)) return h;
    const v = seed(h.stem), u = used[h.season] || { motif: {}, whole: {} };
    let best, least = Infinity;
    for (let i = 0; i < COUNT; i++) {
      const m = i < 4 ? v % 3 : (v + (i >> 2) * 8) % motifs.length, pattern = m * 4 + ((v % 2) ^ (i & 3));
      const cost = (u.whole[pattern] || 0) * 1000 + (u.motif[m] || 0);
      if (cost < least) [best, least] = [pattern, cost];
    }
    const own = { ...h, pattern: best };
    take(own);
    return own;
  });
}
