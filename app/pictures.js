// The pictures in the glass, and the words that call for each one.
//
// To add a picture: a name, `is` (words that name the thing itself), `like` (words that lead to it), and `pieces`,
// back to front, as glass.js reads them. The light is a circle of radius 50 about 0,0, x to the right and y down.
// `from` is where the light comes from, `behind` the color of the glass in the background.

import { CUTS } from './glass.js';

const n1 = (n) => String(Math.round(n * 10) / 10);
export const disc = (x, y, r) => `M${n1(x - r)},${y}A${r} ${r} 0 1 1 ${n1(x + r)},${y}A${r} ${r} 0 1 1 ${n1(x - r)},${y}Z`;
const oval = (x, y, a, b) => `M${n1(x - a)},${y}A${a} ${b} 0 1 1 ${n1(x + a)},${y}A${a} ${b} 0 1 1 ${n1(x - a)},${y}Z`;
const round = (x, y, r, deg) => { const a = (deg * Math.PI) / 180; return `${n1(x + r * Math.sin(a))},${n1(y - r * Math.cos(a))}`; };
export const star = (tips, x, y, out, dip, turn = 0) => `M${Array.from({ length: tips * 2 }, (_, i) => round(x, y, i % 2 ? dip : out, turn + (i * 180) / tips)).join('L')}Z`;
// Both halves of something even, from its right half drawn from top to bottom with M, L, C and Q.
function even(half) {
  const steps = [...half.matchAll(/([MLCQ])([^MLCQ]+)/g)].map(([, c, p]) => [c, p.trim().split(/\s+/).map((q) => q.split(',').map(Number))]);
  const flip = ([x, y]) => `${n1(-x)},${y}`;
  let back = '';
  for (let i = steps.length - 1; i > 0; i--) back += steps[i][0] + [...steps[i][1].slice(0, -1).reverse(), steps[i - 1][1].at(-1)].map(flip).join(' ');
  return `${half}L${flip(steps.at(-1)[1].at(-1))}${back}Z`;
}
// Land or water: everything in the light below a line that runs from height a at the left to height b at the right.
function land(a, b, line = '') {
  const x = (y) => n1(Math.sqrt(2500 - y * y));
  return `M-${x(a)},${a}${line || 'L'}${line ? ' ' : ''}${x(b)},${b}A50 50 0 ${a + b < 0 ? 1 : 0} 1 -${x(a)},${a}Z`;
}
const sun = (x, y, r) => [['y1', disc(x, y, r + 5)], ['y0', disc(x, y, r)]];
const cross = (x, top, foot, arm, bar, w) => `M${x - w},${top}H${x + w}V${bar - w}H${x + arm}V${bar + w}H${x + w}V${foot}H${x - w}V${bar + w}H${x - arm}V${bar - w}H${x - w}Z`;
const HEART = (x, y, k) => { const p = (a, b) => `${n1(x + a * k)},${n1(y + b * k)}`; return `M${p(0, 26)}C${p(-10, 16)} ${p(-27, 6)} ${p(-27, -9)}C${p(-27, -25)} ${p(-6, -27)} ${p(0, -12)}C${p(6, -27)} ${p(27, -25)} ${p(27, -9)}C${p(27, 6)} ${p(10, 16)} ${p(0, 26)}Z`; };

export const pictures = {
  cup: {
    is: 'cup chalice towel basin', like: 'supper table wine maundy communion sacrament blood humble humility serve servant', from: [0, -20],
    pieces: [
      ['n2', land(22, 22)],
      ['w0', 'M-34,17L34,17L30,40L18,37L4,45L-10,38L-24,43Z'], ['w2', 'M-34,17L-22,17L-15,40.500L-24,43Z'], ['w1', 'M4,17L16,17L18,37L4,45Z'], ['w2', 'M27,17L34,17L30,40L23,38Z'],
      ['b1~2.6.', 'M-27.5,35L-12,31L3,37L19,30L31,33'],
      ['y1', even('M0,-36L25,-36C26,-13 15,-6 4,-3L4,8C6,15 19,15 20,25L0,25')],
      ['y2', 'M25,-36C26,-13 15,-6 4,-3L4,8C6,15 19,15 20,25L9,25C9,16 2,14 1,6L1,-2C10,-8 14,-16 13,-34Z'],
      ['r1', oval(0, -36, 25, 6.5)], ['r1', disc(0, 3, 6)], ['y0.', 'M-19,-26C-18,-18 -15,-14 -11,-11C-14,-17 -15,-21 -15,-25Z'],
    ],
  },
  heart: {
    is: 'heart hearts', like: 'restless desire longing love burning', from: [0, 4], behind: 'b',
    pieces: [
      ['o1', 'M-13,-14C-20,-26 -10,-32 -11,-44C-3,-40 -2,-34 -1,-30C1,-37 4,-42 10,-47C8,-36 20,-28 13,-14Z'], ['y1', 'M-6,-12C-10,-22 -3,-26 -2,-33C4,-28 9,-20 6,-12Z'],
      ['r1', HEART(0, 14, 1.1)],
      ['r2', 'M0,42.6C11,31.6 29.7,20.6 29.7,4.100C29.7,-4 25,-9 19,-10C24,8 10,22 0,28Z'], ['r0', 'M-23,4C-24,-4 -17,-8 -11,-6C-15,-2 -17,4 -16,11C-20,10 -22,8 -23,4Z'],
      ['|', 'M0,0.8L0,28'], ['|', 'M-16,11L0,28'],
    ],
  },
  hands: {
    is: 'pray prayer praying prayers lips', like: 'our father amen petition teach', from: [0, -14], behind: 's',
    pieces: [
      ['b1', even('M0,24L6,22L19,14L36,30L24,46C16,49 8,50 0,50')], ['b2', 'M6,22L0,24L0,50C8,50 16,49 24,46Z'],
      ['w1', 'M4,26L18,17L23,23L8,33Z'], ['w1', 'M-4,26L-18,17L-23,23L-8,33Z'],
      ['y0', 'M0,-40C6,-38 9,-30 10,-22L14,-2C18,5 20,10 19,16L4,27C1,22 0,16 0,10Z'], ['o0', 'M0,-40C-6,-38 -9,-30 -10,-22L-14,-2C-18,5 -20,10 -19,16L-4,27C-1,22 0,16 0,10Z'],
      ['|', 'M10,-22C7,-14 7,-4 9,4M-10,-22C-7,-14 -7,-4 -9,4M0,2C6,2 10,8 11,14M0,2C-6,2 -10,8 -11,14'],
    ],
  },
  palm: {
    is: 'hand grip hold wise', like: 'assurance saved keep held fingers pluck promise sure', from: [0, 0], behind: 'b',
    pieces: [
      ['y0~9', 'M-15,0L-19,-27'], ['y0~9.5', 'M-4,-4L-6,-38'], ['y0~9.5', 'M7,-4L8,-37'], ['y0~8.5', 'M17,2L22,-24'],
      ['y0~10', 'M-15,24L-33,3'],
      ['w1', 'M-15,48L-16,34L16,34L15,47Z'], ['b1', 'M-24,43L-20,36L20,36L24,43A50 50 0 0 1 -24,43Z'],
      ['y0', 'M-20,-4C-10,-9 14,-9 22,-1C24,12 21,26 15,37L-14,37C-18,30 -26,24 -27,17C-22,12 -20,6 -20,-4Z'],
      ['r1', HEART(1, 13, 0.62)], ['r2', 'M1,29C8,23 17.7,16.7 17.7,7.500C17.7,2 14,-1 10,-1C12,10 6,17 1,21Z'],
    ],
  },
  crown: {
    is: 'crown king kingdom throne reign', like: 'son of man dominion majesty glory clouds lord', from: [0, -8],
    pieces: [
      ['w1', land(24, 24, 'C-46,12 -30,10 -26,18C-22,6 -4,6 0,16C4,6 22,6 26,18C30,10 46,12')], ['b0', land(34, 34, 'C-34,24 -20,24 -16,33C-10,24 8,24 12,33C18,24 34,24')],
      ['r1', 'M-24,2L24,2L26,-10L-26,-10Z'],
      ['y1', 'M-25,14L-32,-20L-17,-6L-12,-24L0,-8L12,-24L17,-6L32,-20L25,14Q0,20 -25,14Z'], ['y2', 'M0,-8L12,-24L17,-6L32,-20L25,14Q12,17.5 0,17.500Z'],
      ['y0', 'M-26.5,6Q0,12 26.5,6L25,15Q0,21 -25,15Z'], ['r1', disc(0, 13, 3.6)], ['b1', disc(-14, 12, 3)], ['b1', disc(14, 12, 3)],
      ['r1', disc(-32, -22, 4)], ['r1', disc(-12, -27, 4)], ['r1', disc(12, -27, 4)], ['r1', disc(32, -22, 4)],
    ],
  },
  ladder: {
    is: 'ladder ascent climb climbing', like: 'school soul steps rising return cave upward', from: [0, -30], behind: 'v',
    pieces: [
      ...sun(0, -32, 10),
      ['v3', 'M-49,-8C-34,2 -38,18 -26,28C-28,38 -22,44 -20,45.800A50 50 0 0 1 -49,-8Z'], ['v3', 'M49,-8C36,0 36,16 27,26C28,36 23,42 20,45.800A50 50 0 0 0 49,-8Z'],
      ['v2', 'M-49,-8C-42,-4 -40,2 -38.5,8L-47,17A50 50 0 0 1 -49,-8Z'], ['v2', 'M49,-8C43,-4 40,0 38,8L47,17A50 50 0 0 0 49,-8Z'],
      ['o0~3.6', 'M-14.5,37H14.5'], ['o0~3.4', 'M-13,24H13'], ['o0~3.2', 'M-11.5,12H11.5'], ['o0~3', 'M-10,1H10'], ['o0~2.6', 'M-9,-9H9'],
      ['o1~5', 'M-17,47L-7,-20'], ['o1~5', 'M17,47L7,-20'],
    ],
  },
  crosses: {
    is: 'crucified crucifixion calvary golgotha tremble', like: 'friday cross nails thief forsaken died passion', from: [0, -16],
    pieces: [
      ['n3', land(26, 26, 'C-28,24 -18,12 0,11C18,12 28,24')], ['r3', land(38, 34, 'C-24,28 -6,36 10,32C22,29 34,30')],
      ['n1', cross(-29, -9, 25, 9, -1, 2.4)], ['n1', cross(29, -9, 25, 9, -1, 2.4)],
      ['y0', cross(0, -38, 17, 18, -21, 3.8)],
    ],
  },
  tomb: {
    is: 'tomb grave risen resurrection easter', like: 'death stone buried morning rose universe changed', from: [-6, 8],
    pieces: [
      ['w3', land(18, 18, 'C-38,-4 -28,-24 -8,-25C14,-26 32,-10 38,6C40,12 42,16')],
      ['w2', 'M-46.5,18C-38,-4 -28,-24 -8,-25C-14,-16 -22,-12 -26,2L-26,24L-44,24Z'], ['w2', 'M-8,-25C14,-26 32,-10 38,6L12,2C8,-8 2,-12 -8,-13Z'],
      ['y1', 'M-25,30L-25,4A18 18 0 0 1 11,4L11,30Z'], ['y0', 'M-17,30L-17,6A10 10 0 0 1 3,6L3,30Z'],
      ['g2', land(30, 27, 'C-24,26 -10,32 4,30C18,28 30,32')], ['g1', land(40, 40, 'C-18,32 8,42')],
      ['n1', disc(24, 17, 16)], ['n2', 'M24,1A16 16 0 0 1 24,33C30,24 30,10 24,1Z'], ['n0', disc(22, 17, 5)],
    ],
  },
  lily: {
    is: 'lily lilies flower garden', like: 'spoken mary name easter gardener blossom morning', from: [0, -10], behind: 'b',
    pieces: [
      ['g1~4', 'M0,-2C2,16 -2,30 0,47'], ['g1', 'M0,40C-6,22 -20,14 -36,14C-30,30 -18,40 0,46Z'], ['g2', 'M0,40C6,20 18,8 36,4C34,22 20,38 0,46Z'],
      ['|', 'M-30,18C-18,24 -8,32 0,42M31,9C18,20 8,30 0,42'],
      ...[60, 180, 300].map((a) => ['w2', petal(0, -14, 35, 10, a)]), ...[0, 120, 240].map((a) => ['w0', petal(0, -14, 35, 12, a)]),
      ['y1', star(6, 0, -14, 14, 4, 30)], ['o1', disc(0, -14, 4)],
    ],
  },
  book: {
    is: 'book bible scripture read reading', like: 'veil word page psalm study text lifted', from: [0, -6], behind: 's',
    pieces: [
      ['r1', 'M-16,-47.400C-18,-22 -26,-8 -44,-2L-44,24A50 50 0 0 1 -16,-47.400Z'], ['r2', 'M-28,-41.400C-30,-22 -36,-10 -46,-4L-49,8A50 50 0 0 1 -28,-41.400Z'],
      ['r1', 'M16,-47.400C18,-22 26,-8 44,-2L44,24A50 50 0 0 0 16,-47.400Z'], ['r2', 'M28,-41.400C30,-22 36,-10 46,-4L49,8A50 50 0 0 0 28,-41.400Z'],
      ['n2', 'M-39,2L0,10L39,2L39,34L0,42L-39,34Z'],
      ['w0', 'M0,8C-10,-2 -24,-4 -35,-1L-35,29C-24,26 -10,28 0,37Z'], ['w1', 'M0,8C10,-2 24,-4 35,-1L35,29C24,26 10,28 0,37Z'],
      ['v2~1.2', 'M-29,6C-20,4.5 -12,7 -6,12M-29,13C-20,11.5 -12,14 -6,19M-29,20C-20,18.5 -12,21 -6,26'], ['r1', cross(19, 3, 25, 7, 10, 2)],
    ],
  },
  river: {
    is: 'river crossing bank jordan', like: 'face death last shore waters ground city jerusalem heaven', from: [0, -16], behind: 'v',
    pieces: [
      ...sun(0, -24, 13),
      ['g1', land(6, 6, 'C-30,-2 -20,0 0,0C20,0 30,-2')],
      ['w1', 'M-34,4L-34,-10L-13,-10L-13,4Z'], ['w1', 'M34,4L34,-10L13,-10L13,4Z'], ['|', 'M-34,-3H-13M-24,-10V-3M34,-3H13M24,-10V-3'],
      ['w0', 'M-15,5L-15,-26L-11,-26L-11,-22L-7,-22L-7,-26L-2.5,-26L-2.5,-22L2.5,-22L2.5,-26L7,-26L7,-22L11,-22L11,-26L15,-26L15,5Z'], ['y1', 'M-8,5L-8,-7A8 8 0 0 1 8,-7L8,5Z'], ['y0.', 'M-4,5L-4,-6A4 4 0 0 1 4,-6L4,5Z'],
      ['b0', land(10, 10, 'Q-40,4 -31,10T-14,10T3,10T20,10T37,10T')], ['y0.', 'M-6,13L6,13L4,17L-4,17Z'], ['b1', land(22, 22, 'Q-36,15 -26,22T-8,22T10,22T28,22T')], ['b2', land(35, 35, 'Q-28,28 -18,35T0,35T18,35T')],
    ],
  },
  tree: {
    is: 'season seasons time tree', like: 'ecclesiastes everything planting winter spring summer autumn wheel', from: [0, -12], behind: 'b',
    pieces: [
      ['g2', land(34, 34, 'C-20,27 20,27')], ['g1', land(43, 43, 'C-12,36 12,36')],
      ['n1', 'M-9,42C-4,34 -4,28 -5,18L-22,0L-17,-4L-4,8L-3,-20L3,-20L4,8L17,-4L22,0L5,18C4,28 4,34 9,42Z'], ['n2', 'M3,-20L4,8L17,-4L22,0L5,18C4,28 4,34 9,42L1,42C0,26 1,10 0,-20Z'],
      ['b0', cloud(-24, 3, 17)], ['o1', cloud(24, 3, 17)], ['r0', cloud(-15, -24, 19)], ['g1', cloud(15, -24, 19)],
      ['w0', disc(-19, -31, 3.2)], ['w0', disc(-8, -23, 3.2)], ['w0', disc(-20, -18, 3.2)], ['y1', disc(15, -25, 6)], ['r1', disc(27, -3, 3.2)], ['r1', disc(20, 7, 3.2)], ['y1', disc(31, 8, 3)],
      ['w0', star(6, -25, 3, 10, 3)],
    ],
  },
  hourglass: {
    is: 'hourglass hour beautiful', like: 'time beauty its days age moment', from: [0, -36], behind: 'v',
    pieces: [
      ['b0', even('M0,-34L22,-34C22,-14 6,-8 4,0C6,8 22,14 22,34L0,34')],
      ['o1', even('M0,-18L18.5,-18C14,-9 5,-6 3,0L0,0')], ['o1', even('M0,24L12,27C18,29 21,31 22,34L0,34')], ['o1~1.6', 'M0,0L0,6'],
      ['g1~2.6', 'M0,28L0,14'], ...[0, 72, 144, 216, 288].map((a) => ['r0', disc(...round(0, 13, 6, a).split(',').map(Number), 4.6)]), ['y1', disc(0, 13, 3.4)],
      ['n1', 'M-29,-41L29,-41L29,-33L-29,-33Z'], ['n1', 'M-29,33L29,33L29,41L-29,41Z'], ['n0~4', 'M-26,-32L-26,32M26,-32L26,32'],
    ],
  },
  fountain: {
    is: 'spring fountain flows flow', like: 'giving outward pour poured water living gift stream', from: [0, -20], behind: 'v',
    pieces: [
      ['b1~4', 'M0,10L0,-36'], ['b0~4', 'M-2,8L-2,-24C-4,-38 -16,-36 -19,-18L-20,6'], ['b0~4', 'M2,8L2,-24C4,-38 16,-36 19,-18L20,6'],
      ['w0~3.6', 'M-4,8L-6,-18C-12,-42 -32,-34 -35,-4L-35,14'], ['w0~3.6', 'M4,8L6,-18C12,-42 32,-34 35,-4L35,14'],
      ['w0', disc(0, -38, 5)],
      ['b1', land(33, 33, 'Q-20,26 0,33T')],
      ['w2', even('M0,20L7,20L10,42L0,42')], ['w1', even('M0,4L30,4C30,18 14,24 0,24')], ['w3', 'M30,4C30,18 14,24 0,24C12,20 18,14 18,4Z'], ['b0', oval(0, 4, 30, 5)],
    ],
  },
  scroll: {
    is: 'debt ledger account letter', like: 'owe paid pay write written owed law forgive forgiveness forgiven', from: [0, 0], behind: 's',
    pieces: [
      ['w1', 'M-24,-32L18,-32L18,32L-24,32Z'], ['w2', 'M8,-32L18,-32L18,32L8,32Z'],
      ['v2~2', 'M-18,-20L10,-20M-18,-11L12,-11M-18,-2L6,-2'], ['r1', HEART(-6, 16, 0.42)],
      ['n0', 'M-30,-40L24,-40L24,-31L-30,-31Z'], ['n0', 'M-30,31L24,31L24,40L-30,40Z'], ['n2', disc(-30, -35.5, 5)], ['n2', disc(24, -35.5, 5)], ['n2', disc(-30, 35.5, 5)], ['n2', disc(24, 35.5, 5)],
      ['b0', 'M7,20C6,2 20,-22 42,-24C44,-8 34,6 14,14Z'], ['b1', 'M7,20C16,4 28,-12 42,-24C44,-8 34,6 14,14Z'], ['|', 'M34,-4L25,-3M27,4L19,4M22,-14L22,-6'], ['y1', 'M14,14L2,30L7,18Z'],
    ],
  },
  tower: {
    is: 'babylon tower babel empire beast falls', like: 'fall fallen harlot rome city pride ruin judgment', from: [0, 20], behind: 'v',
    pieces: [
      ['r1', 'M-46,20C-42,6 -34,10 -36,-6C-26,0 -26,8 -24,12C-22,-6 -14,-10 -16,-26C-4,-16 0,-4 4,4C6,-6 14,-10 14,-22C24,-10 24,0 26,8C30,4 34,0 34,-10C44,2 42,12 46,20Z'],
      ['o1', 'M-40,28C-36,14 -30,16 -31,6C-22,12 -18,18 -14,24L14,24C18,14 24,14 26,4C34,12 34,20 40,28Z'],
      ['n1', 'M-30,40L-26,22L26,22L30,40Z'], ['n0', 'M-22,22L-19,6L19,6L22,22Z'], ['n1', 'M-16,6L-13,-9L-4,-5L4,-11L13,-6L16,6Z'],
      ['n0', 'M-2,-20L16,-32L25,-18L8,-8Z'], ['n1', 'M20,-38L30,-42L35,-34L25,-29Z'], ['n0', 'M29,-14L37,-17L39,-8L31,-6Z'], ['n1', 'M-24,-8L-18,-12L-15,-6L-21,-2Z'],
      ...[-15, 0, 15].map((x) => ['n3', `M${x - 4},40V32A4 4 0 0 1 ${x + 4},32V40Z`]), ...[-9, 9].map((x) => ['n3', `M${x - 3},22V15A3 3 0 0 1 ${x + 3},15V22Z`]),
      ['|', 'M2,-8L-3,0L3,6L-2,14L1,22'], ['v3', land(40, 40)],
    ],
  },
  bush: {
    is: 'tetragrammaton bush yhwh', like: 'letters being moses i am name', from: [0, -4], behind: 'v',
    pieces: [
      ['r1', 'M0,46C-26,46 -44,30 -40,6C-39,-6 -32,-10 -33,-22C-26,-18 -23,-12 -22,-6C-20,-20 -8,-26 -9,-46C4,-38 8,-28 8,-18C13,-22 15,-28 14,-36C24,-28 26,-16 26,-8C30,-12 31,-16 31,-22C40,-12 42,0 40,12C38,32 24,46 0,46Z'],
      ['o1', 'M0,46C-22,46 -36,32 -33,10C-32,2 -29,-2 -29,-8C-24,-4 -20,2 -19,6C-17,-10 -5,-14 -6,-32C2,-26 6,-16 7,-6C12,-10 14,-14 15,-22C21,-14 22,-4 22,2C26,0 28,-4 29,-8C34,0 35,8 33,16C30,34 18,46 0,46Z'],
      ['r2', 'M-36,20C-37,8 -33,-6 -29,-8C-12,-3 12,-3 29,-8C35,0 37,10 34,19C20,25 -20,25 -36,20Z'],
      ['n1~4', 'M0,49L0,30M0,42L-16,30M0,42L16,30'], ...[[-20, 27, -60], [-10, 33, -20], [20, 27, 60], [10, 33, 20], [-24, 37, -100], [24, 37, 100], [0, 28, 0]].map(([x, y, a]) => ['g1', petal(x, y + 4, 11, 4, a)]),
      ...['M26.6,-7L32.2,-7L30.9,2.6', 'M4.1,-7L20.3,-7L20.3,17M6.6,3.8L6.6,17', 'M-9.7,-7L-4.7,-7L-4.7,17', 'M-32.2,-7L-15.9,-7L-15.9,17M-29.7,3.8L-29.7,17'].map((d) => ['w0~4.4', d]),
    ],
  },
  helmet: {
    is: 'war battle fight weapons helmet mind', like: 'thoughts thought captivity captive prisoner strongholds armor enemy', from: [0, 0], behind: 's',
    pieces: [
      ['r1', 'M-30,-14C-34,-38 -14,-49 0,-49C14,-49 34,-38 30,-14L20,-18C18,-30 10,-34 0,-34C-10,-34 -18,-30 -20,-18Z'], ['|', 'M-29,-28L-18,-23M-19,-41L-12,-32M0,-49L0,-34M19,-41L12,-32M29,-28L18,-23'],
      ['b0', even('M0,-34C22,-34 27,-14 25,4L21,30L6,44L5,14L0,14')], ['b1', 'M0,-34C22,-34 27,-14 25,4L21,30L6,44L5,14L4,-2L0,-6Z'],
      ['v3', even('M0,-4L4,-4C10,-6 17,-5 20,0C16,7 9,8 5,7L5,40L0,46')],
      ['y1', even('M0,-34L3.5,-34L4.5,-4L3.5,16L0,20')], ['y1~3', 'M-22,-13C-12,-18 -8,-17 -4.5,-15M22,-13C12,-18 8,-17 4.5,-15'],
    ],
  },
  wave: {
    is: 'wave waves light', like: 'universe spoken voice sound song creation frequency speech', from: [0, 0], behind: 'v',
    pieces: [
      ['o1', disc(0, 0, 26)], ['y1', disc(0, 0, 20)], ['y0', disc(0, 0, 12)],
      ...spectrum(),
    ],
  },
  watch: {
    is: 'watch silence sheep flock shepherds', like: 'keeping night christmas eve waiting shepherd still', from: [10, -22], behind: 'b',
    pieces: [
      ['y1', star(4, 12, -20, 17, 7, 45)], ['y0', star(4, 12, -20, 28, 6)], ['w0', disc(12, -20, 4)], ['y0', star(4, -28, -20, 6, 2)], ['y0', star(4, -10, -38, 5, 2)], ['y0', star(4, 39, -1, 5, 2)],
      ['g2', land(14, 26, 'C-26,8 -8,20 14,22C28,23 38,22')], ['g1', land(32, 34, 'C-20,24 0,34 20,30C28,29 36,30')],
      ['n3~4', 'M-20,28L-20,37M-11,29L-11,38M5,29L5,38M-3,29L-3,37'],
      ['w0', 'M-24,26C-32,22 -29,11 -21,12C-20,4 -9,3 -6,8C-1,3 10,5 9,13C16,14 15,25 8,26C5,33 -4,33 -6,29C-10,34 -20,33 -24,26Z'], ['w2', 'M-24,26C-12,24 0,26 8,26C5,33 -4,33 -6,29C-10,34 -20,33 -24,26Z'],
      ['n3', 'M7,9C12,5 20,7 23,14C24,19 20,22 16,21C10,20 6,15 7,9Z'], ['w1', 'M5,9C2,5 6,1 13,4C14,8 10,11 5,9Z'],
    ],
  },
  home: {
    is: 'home road house inn', like: 'way journey long door bethlehem window return', from: [4, -14], behind: 'v',
    pieces: [
      ['y0', star(4, -20, -26, 17, 4)], ['y0', star(4, 34, -26, 5, 2)], ['y0', star(4, 4, -41, 5, 2)],
      ['b2', land(4, 2, 'C-34,-8 -18,-8 -8,2C6,-6 30,-8')], ['g3', land(14, 14, 'C-30,2 20,2')],
      ['y1', 'M10,14C2,18 -16,18 -14,25C-12,31 14,30 10,38C8,43 -10,45 -22,44.900A50 50 0 0 0 30,40C34,28 6,26 6,22C8,19 18,18 20,14Z'],
      ['g2', 'M-47.5,14C-36,14 -18,16 -10,17C-24,22 -22,28 -8,31C2,33 0,37 -12,39C-22,41 -28,41 -30,40A50 50 0 0 1 -47.5,14Z'], ['g2', 'M47.5,14C38,14 28,14 22,15C18,20 12,20 12,22C16,25 36,28 34,37A50 50 0 0 0 47.5,14Z'],
      ['n0', 'M0,-8L32,-8L32,15L0,15Z'], ['r1', 'M-6,-7L4,-24L28,-24L38,-7Z'], ['n2', 'M20,-24L20,-31L26,-31L26,-24Z'],
      ['y0', 'M10,15L10,3A5.5 5.5 0 0 1 21,3L21,15Z'], ['y0', 'M25,-3L30,-3L30,4L25,4Z'], ['y0', 'M2,-3L7,-3L7,4L2,4Z'],
    ],
  },
  lines: {
    is: 'line lines crosses center', like: 'whisper forms geometry pattern circle shape cross everything', from: [0, 0], behind: 'b',
    pieces: [
      ...[22.5, 45, 67.5, 112.5, 135, 157.5].map((a) => ['y1~1.5', `M${round(0, 0, 50, a)}L${round(0, 0, 50, a + 180)}`]),
      ['y0~2', disc(0, 0, 37)], ['y0~2', disc(0, 0, 22)], ['w0', disc(...at(37, 45), 4.5)], ['r1', disc(...at(37, 245), 4)], ['b0', disc(...at(22, 315), 3.5)], ['o1', disc(...at(22, 135), 3.5)],
      ['y0', cross(0, -47, 47, 33, -7, 5)], ['r1', disc(0, -7, 4.5)],
    ],
  },
  chirho: {
    is: 'christ messiah anointed whole', like: 'name jesus oil christos hebrew greek', from: [0, 0], behind: 's',
    pieces: [
      ['r1', disc(0, 0, 41)], ['r2', 'M0,-41A41 41 0 0 1 0,41A41 60 0 0 0 0,-41Z'], ['y0~2', disc(0, 0, 36)],
      ['y1~6.5', 'M-24,-13L24,27M24,-13L-24,27'], ['y0~7', 'M0,40L0,-30C20,-36 24,-8 0,-7'],
    ],
  },
  gate: {
    is: 'garden gate eden paradise', like: 'road ends walk way tree sepulchre open', from: [0, 0], behind: 's',
    pieces: [
      ['w2', 'M-37,33.600L-37,-6A37 37 0 0 1 37,-6L37,33.600A50 50 0 0 1 -37,33.600Z'], ['|', 'M-37,8L-26,8M-37,-6L-26,-6M-34,-20L-24,-15M-24,-34L-17,-26M-9,-42L-7,-31M9,-42L7,-31M24,-34L17,-26M34,-20L24,-15M37,-6L26,-6M37,8L26,8M-37,22L-26,22M37,22L26,22'],
      ['b0', 'M-26,42.700L-26,-6A26 26 0 0 1 26,-6L26,42.700A50 50 0 0 1 -26,42.700Z'], ['y1', disc(0, 4, 13)],
      ['g2', 'M-26,42.700L-26,20C-14,12 14,12 26,20L26,42.700A50 50 0 0 1 -26,42.700Z'], ['w0', 'M-4,22L4,22C4,32 12,40 15,47.700A50 50 0 0 1 -15,47.700C-12,40 -4,32 -4,22Z'],
      ['n1~4.5', 'M0,22L0,0'], ['g1', cloud(0, -10, 16)], ['r1', disc(-7, -8, 2.8)], ['r1', disc(6, -14, 2.8)], ['r1', disc(4, -3, 2.8)], ['r1', disc(-4, -18, 2.8)],
      ['n1', 'M-26,-6L-16,0L-16,42L-26,36Z'], ['n1', 'M26,-6L16,0L16,42L26,36Z'], ['|', 'M-21,-3L-21,39M21,-3L21,39'],
    ],
  },
  star: {
    is: 'star stars', like: 'epiphany magi wise bethlehem east shining night heavens', from: [0, -6], behind: 'b',
    pieces: [
      ['y1', star(4, 0, -6, 24, 8, 45)], ['y0', star(4, 0, -6, 42, 9)], ...[0, 90, 180, 270].map((a) => ['y1', `M0,-6L${round(0, -6, 42, a)}L${round(0, -6, 9, a + 45)}Z`]), ['w0', disc(0, -6, 5)],
      ['v3', land(34, 36, 'L-30,34 -30,28 -20,28 -20,34 -12,34 -12,24 -5,18 2,24 2,34 14,34 14,29 26,29 26,35')], ['y1', 'M-7,34V28H-3V34Z'], ['y1', 'M18,38V33H22V38Z'],
    ],
  },
  candle: {
    is: 'candle lamp lantern', like: 'light shine wick vigil lighted burning dark', from: [0, -22], behind: 'b',
    pieces: [
      ['y1', disc(0, -24, 17)], ['o1', 'M0,-46C10,-32 13,-26 9,-17C6,-11 -6,-11 -9,-17C-13,-26 -8,-32 0,-46Z'], ['y0', 'M0,-34C5,-26 6,-22 4,-18C2,-15 -2,-15 -4,-18C-6,-22 -4,-27 0,-34Z'],
      ['w1', 'M-8,-10L8,-10L8,30L-8,30Z'], ['w2', 'M2,-10L8,-10L8,30L2,30Z'], ['w0', 'M-8,-10Q0,-15 8,-10L8,-3Q5,5 3,-2Q0,-6 -2,2Q-5,8 -8,0Z'],
      ['y1', 'M-24,28L24,28C22,38 14,41 0,41C-14,41 -22,38 -24,28Z'], ['y2', 'M24,28C22,38 14,41 0,41C8,38 12,34 12,28Z'], ['y1~3.6', 'M23,31C34,26 36,38 20,37'],
    ],
  },
  dove: {
    is: 'dove spirit pentecost', like: 'holy ghost peace baptism wind breath descend', from: [0, -30], behind: 'b',
    pieces: [
      ['w2', 'M8,-4C8,-20 20,-36 36,-33C38,-20 30,-6 18,4Z'], ['|', 'M29,-32C28,-20 22,-10 14,-1'],
      ['g1~2.4', 'M31,-3C36,2 38,8 37,16'], ['g1', petal(36, 6, 12, 4, -60)], ['g1', petal(37, 11, 12, 4, 120)], ['g1', petal(37, 15, 11, 4, 190)],
      ['w0', 'M35,-5L27,-1C26,10 14,22 -4,22C-14,22 -20,24 -27,31L-43,25L-35,19L-44,10L-28,8C-16,6 4,0 12,-10C16,-17 26,-16 28,-10Z'], ['|', 'M-35,19L-20,15M-28,8L-20,15'], ['n3.', disc(22, -8, 1.9)],
      ['w1', 'M12,6C10,-16 -6,-38 -27,-41C-36,-26 -28,-4 -12,10C-4,15 8,14 12,6Z'], ['|', 'M-22,-40C-24,-24 -16,-8 -4,4M-10,-34C-12,-20 -4,-8 4,2M-31,-31C-31,-18 -22,-4 -12,6'],
    ],
  },
  lion: {
    is: 'lion judah', like: 'courage roar strong daniel den', from: [0, 0], behind: 'b',
    pieces: [
      ['o2', star(14, 0, 0, 45, 34)], ['o1', star(12, 0, 0, 36, 27, 15)], ['y2', disc(-19, -20, 7)], ['y2', disc(19, -20, 7)],
      ['y1', even('M0,-25C14,-25 23,-16 22,-2C21,8 16,12 14,20C10,29 5,31 0,31')], ['y0', even('M0,8C10,6 14,12 13,18C11,27 5,29 0,29')], ['n3', 'M-7,5L7,5L0,14Z'], ['|', 'M0,14L0,20M-7,24Q-1,24 0,20Q1,24 7,24M-15,-10L-6,-7M15,-10L6,-7'], ['n3.', disc(-10, -3, 2.8)], ['n3.', disc(10, -3, 2.8)],
    ],
  },
  fish: {
    is: 'fish fishes fishers', like: 'net sea galilee disciples follow catch', from: [0, -20], behind: 'b',
    pieces: [
      ['b1', land(-14, -14, 'Q-38,-21 -29,-14T-12,-14T5,-14T22,-14T39,-14T')], ['b2', land(26, 26, 'Q-34,19 -25,26T-7,26T11,26T29,26T')],
      ['o1', 'M18,4L42,-12C38,-2 38,10 42,20Z'], ['o1', 'M-8,-12C0,-24 12,-22 16,-10Z'], ['y1', 'M-42,6C-30,-16 6,-18 26,4C6,26 -30,26 -42,6Z'], ['o0', 'M-42,6C-37,-3 -28,-9 -19,-11C-13,-2 -13,12 -19,21C-29,19 -37,13 -42,6Z'],
      ['|', 'M-8,-10C-3,-4 -3,2 -8,5C-3,8 -3,15 -8,21M4,-8C9,-2 9,2 4,5C9,8 9,13 4,18M15,-3C18,1 18,8 15,12'], ['w0', disc(-29, 1, 4)], ['n3.', disc(-29.5, 1, 1.8)],
    ],
  },
  boat: {
    is: 'boat ship storm sea', like: 'waves sail wind galilee harbor noah peter water', from: [18, -26], behind: 'v',
    pieces: [
      ['n0~3.6', 'M0,16L0,-40'], ['w0', 'M4,-36C22,-28 30,-12 30,8L4,8Z'], ['w2', 'M4,-14L25,-12C29,-5 30,0 30,8L4,8Z'], ['r0', 'M-4,-30L-4,8L-25,8C-20,-8 -14,-20 -4,-30Z'],
      ['n1', 'M-36,13L36,13C33,28 24,34 14,35L-14,35C-24,34 -33,28 -36,13Z'], ['n2', 'M-33,22L33,22C30,31 22,34 14,35L-14,35C-22,34 -30,31 -33,22Z'],
      ['b0', land(28, 28, 'Q-34,20 -25,28T-8,28T9,28T26,28T')], ['b1', land(38, 38, 'Q-22,31 -12,38T6,38T24,38T')],
    ],
  },
  bread: {
    is: 'bread manna loaf loaves wheat harvest', like: 'daily hungry hunger eat feed grain sower', from: [0, -14], behind: 'r',
    pieces: [
      ...[-1, 1].flatMap((k) => [['g1~2.6', `M${k * 6},44C${k * 26},36 ${k * 34},14 ${k * 33},-14`], ...[[33, -16, 0], [36, -4, 40], [28, -7, -40], [36, 8, 40], [27, 6, -40], [33, 20, 45], [24, 18, -40]].map(([x, y, a]) => ['y1', petal(k * x, y, 14, 4, k * a)])]),
      ['o1', even('M0,-17C20,-17 28,-4 27,8C26,18 14,22 0,22')], ['y2', even('M0,-13C15,-13 22,-4 21,5C20,12 10,15 0,15')], ['y0', cross(0, -13, 15, 15, 0, 2.6)],
    ],
  },
  vine: {
    is: 'vine branches grapes vineyard fruit', like: 'abide wine husbandman branch bear', from: [0, -20], behind: 'y',
    pieces: [
      ['n1~5', 'M-44,-21C-24,-36 14,-20 38,-31'], ['g1', 'M2,-26C-6,-40 -22,-42 -28,-34C-40,-34 -42,-20 -34,-14C-36,-4 -22,0 -16,-8C-6,-4 2,-12 2,-26Z'], ['g2', 'M2,-26C-6,-24 -20,-20 -34,-14C-36,-4 -22,0 -16,-8C-6,-4 2,-12 2,-26Z'], ['g1', 'M12,-25C13,-38 27,-42 33,-33C42,-27 38,-13 27,-15C19,-13 13,-17 12,-25Z'],
      ...[[-9, -4], [5, -8], [19, -4], [-3, 8], [12, 8], [-9, 19], [5, 20], [19, 19], [-2, 31], [12, 31], [5, 42]].map(([x, y], i) => [i % 3 ? 'v1' : 'v0', disc(x, y, 7.4)]),
    ],
  },
  anchor: {
    is: 'anchor hope steadfast', like: 'sure hold storm harbor trust', from: [0, -20], behind: 'b',
    pieces: [
      ['y1~5', disc(0, -33, 7)], ['y1~7', 'M0,-24L0,36'], ['o1~6', 'M-17,-14L17,-14'], ['y1~7', 'M-32,10C-30,28 -16,38 0,38C16,38 30,28 32,10'], ['y1', 'M-42,14L-32,-4L-22,12Z'], ['y1', 'M42,14L32,-4L22,12Z'],
    ],
  },
  key: {
    is: 'key keys unlock', like: 'kingdom loose bind peter lock open prison', from: [0, -20], behind: 'r',
    pieces: [
      ['y1~6', 'M0,-8L0,42'], ['y1', 'M3,22L20,22L20,28L14,28L14,32L20,32L20,40L3,40Z'], ['y1~6', disc(-9.5, -18, 9)], ['y1~6', disc(9.5, -18, 9)], ['y1~6', disc(0, -33, 9)], ['r1', disc(0, -21, 5)], ['y0~5', 'M-8,-2L8,-2'],
    ],
  },
  crook: {
    is: 'shepherd staff pastor lamb', like: 'sheep lost pasture valley flock psalm lead', from: [0, -20], behind: 'b',
    pieces: [
      ['g2', land(16, 20, 'C-24,6 10,10')], ['g1', land(34, 32, 'C-18,24 12,36')], ['o0~5.6', 'M17,42L17,-20C17,-42 -12,-42 -12,-24C-12,-15 -2,-14 0,-20'],
      ['n3~4', 'M-28,28L-28,38M-20,29L-20,39M-7,29L-7,38M0,28L0,37'], ['w0', 'M-31,26C-39,22 -36,11 -28,12C-26,4 -16,4 -13,8C-8,3 3,5 2,13C9,14 8,25 1,26C-2,33 -11,33 -13,29C-17,34 -27,33 -31,26Z'], ['n3', 'M-26,12C-30,8 -40,8 -42,15C-43,21 -38,24 -34,23C-29,22 -25,18 -26,12Z'],
    ],
  },
  mountain: {
    is: 'mountain mount hill sinai', like: 'sermon beatitudes transfiguration climb high rock', from: [14, -26], behind: 'v',
    pieces: [
      ...sun(16, -22, 11), ['b2', land(20, 10, 'L-28,-8 -12,14 10,-6 26,8')], ['b1', 'M-34,36L-4,-34L30,36Z'], ['b2', 'M-4,-34L30,36L6,36L0,10L4,-6Z'], ['w0', 'M-13,-13L-4,-34L6,-13L2,-8L-2,-14L-7,-7Z'],
      ['g2', land(28, 28, 'C-24,18 14,34')], ['g1', land(39, 38, 'C-14,30 12,42')],
    ],
  },
  rainbow: {
    is: 'rainbow ark flood noah covenant', like: 'promise bow cloud rain sign', from: [0, 6], behind: 'b',
    pieces: [
      ...[['r1', 40], ['o1', 34], ['y1', 28], ['g1', 22], ['v1', 16]].map(([c, r]) => [c, `M${-r},14A${r} ${r} 0 0 1 ${r},14Z`]), ['b0', 'M-10,14A10 10 0 0 1 10,14Z'],
      ['n0', 'M-13,8L-13,-2L0,-10L13,-2L13,8Z'], ['n3', 'M-4,8L-4,0L4,0L4,8Z'], ['n1', 'M-29,7L29,7C27,20 20,26 12,27L-12,27C-20,26 -27,20 -29,7Z'], ['|', 'M-27,15L27,15'],
      ['b1', land(21, 21, 'Q-37,14 -28,21T-10,21T8,21T26,21T')], ['b2', land(33, 33, 'Q-29,26 -19,33T0,33T19,33T')],
    ],
  },
  shield: {
    is: 'shield sword armour armor soldier', like: 'faith fight strength enemy stand strong temptation', from: [0, 0], behind: 's',
    pieces: [
      ['w1', 'M-5,-30L0,-47L5,-30L5,30L-5,30Z'], ['y1', 'M-3,28L3,28L3,40L-3,40Z'], ['y1', disc(0, 43, 4)],
      ['r1', even('M0,-24L28,-24C30,4 20,22 0,34')], ['r2', 'M0,-24L28,-24C30,4 20,22 0,34Z'], ['y1', 'M-5,-24L5,-24L5,-10L28,-10L27,0L5,0L5,31L0,34L-5,31L-5,0L-27,0L-28,-10L-5,-10Z'],
    ],
  },
  harp: {
    is: 'harp psalm psalms sing singing', like: 'song music praise david joy', from: [0, 0], behind: 'v',
    pieces: [
      ...[-14, -6, 2, 10, 18].map((x, i) => ['w0~1.4', `M${x},${-22 + i * 1.5}L${x},${32 - i * 9}`]),
      ['y1~7', 'M-22,34L28,-22'], ['y1~7', 'M-22,34C-26,10 -26,-14 -22,-32'], ['y1~7', 'M-22,-32C-12,-42 -2,-16 12,-20C20,-22 24,-30 30,-24'], ['o1', disc(-22, -34, 6)], ['o1', disc(-22, 36, 6)],
    ],
  },
  tablets: {
    is: 'law commandment commandments decalogue', like: 'moses stone sinai obey statutes ten', from: [0, -10], behind: 'b',
    pieces: [
      ['w2', 'M-32,36L-32,-14A16 16 0 0 1 0,-14L0,36Z'], ['w1', 'M0,36L0,-14A16 16 0 0 1 32,-14L32,36Z'], ['w3', 'M-32,36L32,36L36,42L-36,42Z'],
      ['v2~2.6.', 'M-24,-12H-8M-24,-2H-8M-24,8H-8M-24,18H-8M-24,28H-8M8,-12H24M8,-2H24M8,8H24M8,18H24M8,28H24'],
    ],
  },
  jar: {
    is: 'jar wells thirst oil vessel', like: 'water woman samaria drink pitcher clay potter anoint', from: [0, -20], behind: 'v',
    pieces: [
      ['g2', land(28, 28)], ['b1', land(38, 38, 'C-20,30 20,30')], ['o2~5', 'M12,-24C32,-26 32,-6 22,0'],
      ['o2~5', 'M-10,-24C-30,-26 -30,-6 -20,0'], ['o1', 'M-10,-36L12,-36L10,-22C26,-12 24,18 8,38L-10,38C-26,18 -28,-12 -10,-22Z'], ['o2', 'M12,-36L10,-22C26,-12 24,18 8,38L0,38C12,20 12,-10 2,-22L3,-36Z'],
      ['y1', 'M-22,-6C-10,-1 8,-1 21,-6L21,3C8,8 -10,8 -23,3Z'], ['o0', 'M-14,-41L20,-41L14,-34L-12,-34Z'],
    ],
  },
  thorns: {
    is: 'thorns suffering scourged mocked', like: 'crown passion pain wounds stripes sorrows lent', from: [0, 0], behind: 'r',
    pieces: [
      ...Array.from({ length: 9 }, (_, i) => ['n0', `M${at(27, i * 40 - 9)}L${at(48, i * 40 + 5)}L${at(27, i * 40 + 8)}Z`]), ...Array.from({ length: 9 }, (_, i) => ['n0', `M${at(27, i * 40 + 13)}L${at(11, i * 40 + 27)}L${at(27, i * 40 + 30)}Z`]),
      ['n2~9', disc(0, 0, 27)], ['n1~3.6', `M${Array.from({ length: 72 }, (_, i) => at(27 + 3.2 * Math.cos((i * Math.PI) / 4), i * 5)).join('L')}Z`],
    ],
  },
  trumpet: {
    is: 'trumpet trumpets horn', like: 'jubilee call proclaim sound alleluia return', from: [18, -18], behind: 'b',
    pieces: [
      ['y1~5', 'M-38,28L14,-10'], ['y1', 'M8,-12C18,-18 22,-26 24,-40L42,-15C28,-14 20,-10 13,-3Z'], ['o1', 'M24,-40C32,-38 42,-26 42,-15C34,-18 26,-30 24,-40Z'], ['y0~4', 'M-41,24L-35,32'],
      ['r1', 'M-22,17L2,0L16,18L6,20L8,30L-3,30L-8,40Z'], ['y0', cross(-2, 9, 27, 5, 15, 1.6)],
    ],
  },
  sprout: {
    is: 'seed seeds sprout grow growth root', like: 'planted plant sown soil sower mustard new', from: [0, -20], behind: 'b',
    pieces: [
      ['n2', land(18, 18, 'C-20,10 20,10')], ['n3', land(32, 32, 'C-24,26 16,38')], ['n0~2.4', 'M0,24C-6,30 -14,30 -18,38M0,24C6,30 12,32 16,40M0,24L0,42'], ['o0', oval(0, 20, 8, 6)],
      ['g1~4.6', 'M0,16C-2,4 2,-6 0,-18'], ['g1', petal(0, -2, 38, 13, -58)], ['g0', petal(0, -8, 38, 13, 52)], ['g1', petal(0, -16, 24, 7, 0)], ['|', 'M0,-2L-24,-17M0,-8L22,-26'],
    ],
  },
  rings: {
    is: 'marriage wedding rings bride bridegroom', like: 'husband wife married vow covenant', from: [0, -16], behind: 'r',
    pieces: [
      ['y1~7', disc(-13, 6, 20)], ['y0~7', disc(13, 6, 20)], ['y1~7', `M${round(-13, 6, 20, 30)}A20 20 0 0 1 ${round(-13, 6, 20, 92)}`], ['w0', star(4, 13, -24, 14, 4)], ['b0', 'M13,-27L22,-20L13,-10L4,-20Z'],
    ],
  },
  apple: {
    is: 'serpent sin adam tempted temptation', like: 'eve fall tree eden forbidden', from: [0, 0], behind: 'g',
    pieces: [
      ['n1~4', 'M2,-16C2,-26 6,-32 12,-36'], ['g0', petal(6, -24, 28, 8, 82)],
      ['r1', 'M0,-14C12,-22 32,-18 32,4C32,24 16,38 0,33C-16,38 -32,24 -32,4C-32,-18 -12,-22 0,-14Z'], ['r2', 'M14,-18C26,-16 32,-8 32,4C32,24 16,38 0,33C18,28 24,6 14,-18Z'], ['r0.', 'M-26,0C-25,-9 -19,-12 -12,-11C-18,-7 -20,-1 -20,8Z'],
      ['y1~7', 'M-32,33C-20,42 -4,38 8,26C20,14 2,6 -12,12C-26,18 -36,4 -26,-8'], ['y1', 'M-31,-6C-34,-16 -28,-24 -22,-24C-16,-22 -16,-12 -21,-5Z'], ['r1~1.4', 'M-24,-25L-26,-34M-25,-31L-20,-35'], ['n3.', disc(-25, -15, 1.8)],
    ],
  },
  scales: {
    is: 'scales justice judge judgment balance', like: 'weighed righteousness righteous measure verdict', from: [0, -20], behind: 'v',
    pieces: [
      ['w1~1.4', 'M-29,-22L-40,10M-29,-22L-18,10M29,-22L18,10M29,-22L40,10'], ['y1~5', 'M0,-30L0,34'], ['y1~5', 'M-30,-24C-14,-32 14,-32 30,-24'], ['y1', disc(0, -34, 6)],
      ['y0', 'M-43,9L-15,9C-17,20 -23,23 -29,23C-35,23 -41,20 -43,9Z'], ['y0', 'M43,9L15,9C17,20 23,23 29,23C35,23 41,20 43,9Z'], ['y1', 'M-18,42C-16,34 -8,32 0,32C8,32 16,34 18,42Z'], ['r1', HEART(-29, 3, 0.3)],
    ],
  },
  door: {
    is: 'door knock opened stranger welcome', like: 'enter behold stand threshold hospitality', from: [0, 4], behind: 'v',
    pieces: [
      ['w2', 'M-28,42L-28,-14A28 28 0 0 1 28,-14L28,42Z'], ['|', 'M-28,24H-20M-28,6H-20M-28,-12H-20M-22,-32L-15,-25M0,-42V-33M22,-32L15,-25M28,-12H20M28,6H20M28,24H20'], ['y0', 'M-19,42L-19,-13A19 19 0 0 1 19,-13L19,42Z'], ['y1', 'M-19,42L-19,28L19,28L19,42Z'],
      ['r1', 'M19,-13L19,42L0,47.5L0,-24C6,-33 19,-28 19,-13Z'], ['r2', 'M19,-13L19,42L10,44.6L10,-28C15,-26 19,-20 19,-13Z'], ['y1', disc(5, 12, 2.4)], ['w3', land(42, 42)],
    ],
  },
  flame: {
    is: 'fire flame flames burning tongues', like: 'pentecost spirit holy zeal furnace refiner', from: [0, 10], behind: 'v',
    pieces: [
      ['r1', 'M2,-46C6,-30 28,-22 30,4C31,28 16,42 0,42C-16,42 -31,28 -30,6C-29,-6 -22,-10 -22,-22C-14,-18 -12,-12 -11,-6C-2,-16 -2,-32 2,-46Z'], ['o1', 'M4,-24C8,-12 21,-6 21,12C21,28 11,38 0,38C-12,38 -22,28 -21,12C-20,6 -17,2 -16,-4C-11,0 -9,4 -8,8C0,0 3,-10 4,-24Z'], ['y1', 'M3,0C6,8 13,12 13,22C13,32 7,36 0,36C-7,36 -13,31 -13,23C-12,17 -8,16 -7,12C-2,12 1,6 3,0Z'], ['y0', 'M1,16C4,22 7,23 6,29C5,33 -5,33 -6,28C-6,24 -1,22 1,16Z'],
    ],
  },
  manger: {
    is: 'manger cradle nativity stable born', like: 'christmas child babe infant swaddling bethlehem incarnation birth', from: [0, 4], behind: 'b',
    pieces: [
      ['y0', star(4, 0, -31, 15, 4)], ['n1', 'M-42,2L0,-23L42,2L38,8L0,-14L-38,8Z'], ['n0~4.6', 'M-32,6L-32,34M32,6L32,34'], ['n2', land(34, 34)],
      ['n0~4', 'M-20,36L12,14M20,36L-12,14'], ['y1', 'M-22,18L-26,8L-14,12L-8,4L0,11L8,4L14,12L26,8L22,18Z'], ['y0', 'M-9,14L-13,1L-4,6L0,-8L4,6L13,1L9,14Z'], ['n1', 'M-24,17L24,17L18,29L-18,29Z'], ['|', 'M-21,23H21'],
    ],
  },
  sheath: { // a sword put away, with an olive branch laid across it: "Put up thy sword into the sheath"
    is: 'sheath sheathed', like: 'sword anger angry wrath patience longsuffering peace', from: [0, 0], behind: 'r',
    pieces: sheathed(),
  },
};
function sheathed() {
  const leant = (deg) => { // things drawn upright, then leaned over
    const [sin, cos] = [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)], lean = (x, y) => [x * cos - y * sin, x * sin + y * cos].map((v) => Number(n1(v)));
    return { lean, turned: (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => lean(+x, +y).join()), ball: (x, y, r) => disc(...lean(x, y), r), leaf: (x, y, a, long, wide) => petal(...lean(x, y), long, wide, a + deg) };
  };
  const { turned, ball } = leant(40), branch = leant(-50);
  const leaves = [[26, 21], [-6, 21], [-23, 20]].flatMap(([y, long], i) => [-1, 1].map((k) => [k > 0 ? 'g1' : 'g0', branch.leaf(0, y + k * 2, k * 50, long + (i === 1 ? 3 : 0), 7)]));
  return [
    ['n0~3', branch.turned('M0,46C2,20 -2,0 0,-32')], ...leaves, ['g0', branch.leaf(0, -27, 0, 20, 6.5)], ['v1', branch.ball(-13, 12, 4)], ['v1', branch.ball(13, 9, 4)],
    ['b1', turned('M-7.5,-12L7.5,-12L6.5,38L-6.5,38Z')], ['b2', turned('M0,-12L7.5,-12L6.5,38L0,38Z')],
    ['y1', turned('M-8.8,-13L8.8,-13L8.4,-5L-8.4,-5Z')],
    ['y1', turned('M-7.6,31L7.6,31L7,39C6,45 3,48 0,48C-3,48 -6,45 -7,39Z')],
    ['n0', turned('M-3.8,-36L3.8,-36L3.8,-19L-3.8,-19Z')], ['|', turned('M-3.8,-31L3.8,-28M-3.8,-26L3.8,-23')],
    ['y0', turned('M-23,-15C-24,-19 -22,-22 -18,-21.5C-10,-20.5 10,-20.5 18,-21.5C22,-22 24,-19 23,-15C22,-11 18,-12 17,-14.5C10,-13 -10,-13 -17,-14.5C-18,-12 -22,-11 -23,-15Z')], ['y1', ball(0, -41, 6)], ['r1', ball(0, -41, 2.2)],
  ];
}
function spectrum() { // a wave of light, cut into its colors
  const y = (x) => n1(-20 * Math.sin((x / 25) * Math.PI)), tones = ['r1', 'o1', 'y1', 'g1', 'b0', 'b1', 'v1'], wide = 98 / tones.length;
  const run = (a, b) => `M${Array.from({ length: 9 }, (_, i) => a + ((b - a) * i) / 8).map((x) => `${n1(x)},${y(x)}`).join('L')}`;
  const cuts = tones.map((_, i) => -49 + i * wide);
  return [['w0~10', cuts.map((a, i) => run(a, a + wide).slice(i ? 1 : 0)).join('L')], ...cuts.map((a, i) => [`${tones[i]}~10.`, run(a + 0.9, a + wide - 0.9)])];
}
function at(r, deg) { return round(0, 0, r, deg).split(',').map(Number); }
export function petal(x, y, long, wide, a) {
  const [s, c] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], at = (u, v) => `${n1(x + u * c + v * s)},${n1(y + u * s - v * c)}`;
  return `M${at(0, 0)}C${at(-wide * 1.2, long * 0.35)} ${at(-wide, long * 0.75)} ${at(0, long)}C${at(wide, long * 0.75)} ${at(wide * 1.2, long * 0.35)} ${at(0, 0)}Z`;
}
export function cloud(x, y, r) { // a round shape with a leafy edge
  const n = 7, spots = Array.from({ length: n + 1 }, (_, i) => round(x, y, r * 0.86, (i * 360) / n));
  return `M${spots[0]}${spots.slice(1).map((p) => `A${n1(r * 0.42)} ${n1(r * 0.42)} 0 0 1 ${p}`).join('')}Z`;
}

/* ---------- which picture a homily gets ---------- */

// Its words choose: the title first, then the line under it and the headings, then what it speaks of most.
// `icon: heart` at the top of the homily's file chooses by hand.
const words = Object.entries(pictures).map(([name, { is, like }]) => [name, ...[is, like].map((list) => new RegExp(`\\b(?:${list.split(' ').join('|')})\\b`, 'gi'))]);
const count = (text, word) => (text.match(word) || []).length;
const often = (text, word, size) => Math.min(3, (1000 * count(text, word)) / size); // times in a thousand words

// How often a homily's text names the thing in each picture, in a thousand words; a heading counts as three.
export function spoken({ body = '' }) {
  const text = body.replace(/\n---\n[\s\S]*$/, ''), heads = (text.match(/^#+ .*$/gm) || []).join('\n'), size = Math.max(300, text.split(/\s+/).length);
  return Object.fromEntries(words.map(([name, is, like]) => [name, (1000 * (count(text, is) + 2 * count(heads, is) + 0.15 * count(text, like))) / size]));
}

const CALLS = 2, NAMED = 5; // from here on a homily's words call for a picture, and from here on its title or the line under it names it
function wanted({ main = '', sub = '', body = '' }) {
  const text = body.replace(/\n---\n[\s\S]*$/, ''), heads = (text.match(/^#+ .*$/gm) || []).join('\n'), size = Math.max(600, text.split(/\s+/).length);
  return Object.fromEntries(words.map(([name, is, like]) => [name,
    count(main, is) * 9 + count(sub, is) * 5 + Math.min(4, count(heads, is) * 2) + often(text, is, size)
    + Math.min(6, count(main, like) * 3) + Math.min(4, count(sub, like) * 2) + often(text, like, size) * 0.4]));
}
const usual = { // when no word calls for anything
  advent: ['candle', 'trumpet', 'star'], christmas: ['manger', 'star', 'candle'], epiphany: ['star', 'mountain', 'candle'], lent: ['thorns', 'candle', 'bread'],
  holyweek: ['crosses', 'thorns', 'cup'], easter: ['lily', 'tomb', 'sprout'], pentecost: ['dove', 'flame'], ordinary: ['vine', 'sprout', 'crook', 'candle', 'boat', 'mountain'],
};

// Gives a picture to every homily that has none, oldest first; one that has a picture keeps it. It gets the best of
// those no other homily has, as long as its words call for it. If they call for none of those, a picture its title names
// is used again; without one, it gets one left over that suits its season. Used again means the best ones for it, the
// least used first, and its glass cut another way.
export function dress(homilies) {
  const used = {}, byHand = new Set();
  const take = ({ picture, cut }) => { (used[picture] ??= []).push(cut); };
  const has = (h) => Object.hasOwn(pictures, h.icon || h.picture || '');
  const free = (name) => !used[name] && !byHand.has(name);
  const times = (name) => (used[name] || []).length;
  for (const h of homilies) if (has(h)) h.icon ? byHand.add(h.icon) : take(h);
  const choose = (h) => {
    const score = wanted(h), fit = Object.keys(score).filter((name) => score[name] >= CALLS).sort((a, b) => score[b] - score[a]), best = score[fit[0]] || 0;
    const fresh = fit.find(free) || (best < NAMED && [...usual[h.season], ...usual.ordinary].find(free));
    const again = fit.length ? fit.filter((name) => score[name] >= best * 0.6) : usual[h.season];
    return fresh || again.reduce((a, b) => (times(b) < times(a) ? b : a));
  };
  return homilies.map((h) => {
    if (!h.icon && has(h)) return h;
    const picture = has(h) ? h.icon : choose(h);
    const cuts = Array.from({ length: CUTS }, (_, i) => (used[picture] || []).filter((c) => c === i).length);
    const own = { ...h, picture, cut: picture === h.picture ? h.cut : cuts.indexOf(Math.min(...cuts)) };
    take(own);
    return own;
  });
}
