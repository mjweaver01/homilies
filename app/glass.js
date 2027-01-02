// Cuts and leads the glass: a round light with a picture in it, for any homily.
import { glass } from './season.js';

// Four sheets of each color, from pale to deep. `s` is the color of the homily's own season.
const sheets = {
  r: ['#ff9c8c', '#e8324a', '#b3152f', '#710b24'], o: ['#ffce7d', '#f7962a', '#d2600f', '#8a3408'],
  y: ['#fff0b3', '#ffd04f', '#e09c1f', '#96610f'], g: ['#c4ec96', '#5dbb52', '#26843f', '#11512f'],
  b: ['#b9e2ff', '#4b9deb', '#2360bd', '#152f70'], v: ['#e0c2ff', '#a267df', '#66349f', '#3a1c63'],
  n: ['#e0b27c', '#b57a43', '#7f4d25', '#4b2c14'], w: ['#ffffff', '#f6eedb', '#ddd0b6', '#ab9c84'],
};
export const LEAD = '#17102a';
const n1 = (n) => String(Math.round(n * 10) / 10);
export const seed = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
export function dice(n) { // the same throws every time for the same number
  return () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function mix(a, b, e) {
  const [x, y] = [a, b].map((c) => parseInt(c.slice(1), 16));
  return `#${[16, 8, 0].map((k) => Math.round(((x >> k) & 255) * (1 - e) + ((y >> k) & 255) * e).toString(16).padStart(2, '0')).join('')}`;
}
export const sheet = (code, season) => (code[0] === 's' ? [...[...glass[season]].reverse(), mix(glass[season][0], LEAD, 0.45)] : sheets[code[0]])[code[1]];

// What lies behind the picture: pieces cut along rays from one point, each from a slightly different part
// of the sheet. There are four ways to cut it, for when two homilies have the same picture.
export const CUTS = 4;
function ground({ from: [x, y] = [0, 0], behind = 's', season, cut, throws }) {
  const rays = [13, 9, 16, 11][cut], wild = [0.35, 0.8, 0.1, 0.55][cut], skew = [0, 0.5, 0, 0.3][cut];
  const steps = [[0, 0.36, 0.7, 1], [0, 0.4, 0.72, 1], [0, 0.3, 0.64, 1], [0, 0.45, 0.8, 1]][cut];
  const turn = throws() * 6.3, angle = Array.from({ length: rays }, (_, i) => turn + ((i + (throws() - 0.5) * wild) * 2 * Math.PI) / rays);
  const spot = (a, t) => { // t of the way from the point to the edge of the light
    const [c, s] = [Math.cos(a), Math.sin(a)], b = x * c + y * s, far = -b + Math.sqrt(b * b + 2500 - x * x - y * y);
    return `${n1(x + far * t * c)},${n1(y + far * t * s)}`;
  };
  const bend = angle.map(() => (throws() - 0.5) * wild * 0.25), out = [];
  const [bright, light, dark] = [1, 2, 3].map((k) => sheet(behind + k, season));
  for (let i = 0; i < rays; i++) for (let j = 0; j < steps.length - 1; j++) {
    const at = (k, m) => { const n = (i + k) % rays, a = angle[n] + (k + i >= rays ? 2 * Math.PI : 0) + ((m * skew * 2 * Math.PI) / rays); return spot(a, m === steps.length - 1 || !m ? steps[m] : steps[m] + bend[n]); };
    const edge = j === steps.length - 2;
    // gold where the light comes in, then the color of the glass, deeper toward the edge
    const own = !j ? mix(sheets.y[i % 2 ? 2 : 1], sheets.y[2], throws() * 0.7)
      : edge ? mix(light, dark, 0.35 + throws() * 0.65) : mix(bright, light, (i % 2 ? 0.6 : 0.25) + throws() * 0.4);
    out.push(`<path d="M${at(0, j)}${j ? `L${at(1, j)}` : ''}L${at(1, j + 1)}${edge ? 'A50 50 0 0 0 ' : 'L'}${at(0, j + 1)}Z" fill="${own}"/>`);
  }
  return out.join('');
}

// A picture is a list of pieces, back to front: [color, path]. `y1` is a piece cut from the second yellow sheet,
// `y1~6` a strip of it 6 wide along the path, `y1.` paint without lead, and `|` a line of lead alone.
function piece([code, d], season) {
  if (code === '|') return `<path class="lead" d="${d}"/>`;
  const color = sheet(code, season), wide = parseFloat(code.split('~')[1]);
  if (wide) return `${code.endsWith('.') ? '' : `<path class="strip" d="${d}" stroke-width="${wide + 4.4}"/>`}<path class="strip" d="${d}" stroke="${color}" stroke-width="${wide}"/>`;
  return `<path d="${d}" fill="${color}"${code[2] === '.' ? ' stroke="none"' : ''}/>`;
}

// The whole light, in a circle of radius 58 about 0 0 and always upright: a band in the color of the season, and the picture.
export function light({ season, stem, cut = 0 }, { pieces, from, behind }) {
  const throws = dice(seed(stem)), [deep, mid, pale] = glass[season], beads = 16;
  const band = Array.from({ length: beads }, (_, i) => {
    const [a, b] = [i, i + 1].map((k) => ((k - 0.5) * 2 * Math.PI) / beads), at = (r, t) => `${n1(r * Math.cos(t))},${n1(r * Math.sin(t))}`;
    return `<path d="M${at(50, a)}L${at(57, a)}A57 57 0 0 1 ${at(57, b)}L${at(50, b)}Z" fill="${i % 2 ? mix(mid, pale, throws() * 0.5) : mix(mid, deep, 0.4 + throws() * 0.4)}"/>`;
  }).join('');
  return `<g class="cut">${ground({ from, behind, season, cut, throws })}</g>${pieces.map((p) => piece(p, season)).join('')}<circle class="sheen" r="50"/>${band}`;
}

// Brighter where the light falls and darker toward the lead. Every drawing that holds a light brings this along.
export const sheen = '<radialGradient id="sheen" gradientUnits="userSpaceOnUse" cx="-6" cy="-14" r="62"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#17102a" stop-opacity=".34"/></radialGradient>';
