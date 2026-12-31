// An iris, drawn in a 100-unit radius. Every bright fibre in it is a real day, commit or visitor.
import { readFileSync } from 'node:fs';
import { n, pt, at, rng, lerp } from './kit.mjs';

export const HUES = {
  gold: { base: ['#e79a25', '#a9590f', '#5a2607', '#200c03'], light: '#ffcf6e', dark: '#2c1002', ring: '#ffdf9a', data: ['#fffbe6', '#ffd873', '#ff9f2e'], glow: '#ffb13d' },
  blue: { base: ['#5aa9d6', '#255f92', '#103050', '#050f1c'], light: '#9adcff', dark: '#04101f', ring: '#c9efff', data: ['#f6fdff', '#a6e3ff', '#4fb0ea'], glow: '#4aa8e6' },
};

export const sliver = (a, r0, r1, bend, w) => { const m = (r0 + r1) / 2, h = w / m * 57.3; return `M${pt(r0, a)}Q${pt(m, a + bend - h)} ${pt(r1, a + bend * .3)}Q${pt(m, a + bend + h)} ${pt(r0, a)}Z`; };
const spike = (a, r1) => `M${pt(33, a - .34)}L${pt(r1, a)}L${pt(33, a + .34)}Z`; // a quiet day
export const petal = (a, r0, r1, half) => {
  const mid = lerp(r0, r1, .58);
  return `M${pt(r0, a)}Q${pt(mid, a - half)} ${pt(r1, a)}Q${pt(mid, a + half)} ${pt(r0, a)}Z`;
};

// Quiet days are short fibres near the pupil. Busy days reach for the edge.
export function dayFibres(days) {
  const max = Math.max(...days.map(d => d[1]), 1);
  let quiet = '', busy = '';
  days.forEach(([, count], i) => {
    const a = -90 + (i + 1) / days.length * 360;
    if (!count) { quiet += spike(a, 47 + i * 7 % 5); return; }
    const k = Math.pow(count / max, .38);
    busy += petal(a, 33, lerp(62, 97, k), lerp(.9, 2.5, k));
  });
  return { quiet, busy };
}

// A 24-hour clock with midnight at the top. Fibres reach further where commits crowd together.
export function hourFibres(minutes) {
  const near = m => minutes.reduce((s, o) => { const d = Math.min(Math.abs(o - m), 1440 - Math.abs(o - m)); return s + Math.exp(-d * d / 1800); }, 0);
  const crowd = minutes.map(near), max = Math.max(...crowd, 1);
  let quiet = '', busy = '';
  for (let i = 0; i < 144; i++) quiet += spike(-90 + i / 144 * 360, 47 + i * 7 % 5);
  minutes.forEach((m, i) => { const k = Math.pow(crowd[i] / max, .7); busy += petal(-90 + m / 1440 * 360, 33, lerp(60, 97, k), lerp(.8, 1.7, k)); });
  return { quiet, busy };
}

// One gold fleck per person who said hi. Where it lands depends only on their name.
export function flecks(names) {
  const crowd = lerp(1, .6, Math.min(1, names.length / 365)); // smaller as they fill up
  let d = '';
  for (const who of names) {
    const r = rng(who), a = r() * 360, d0 = 44 + r() * 44, size = (2.2 + r() * 2.4) * crowd;
    const [cx, cy] = at(d0, a);
    const ring = Array.from({ length: 7 }, (_, i) => {
      const b = i / 7 * 360, s = size * (.7 + r() * .6), [px, py] = at(s, b);
      // stretched along the fibres, like a real fleck
      const [ux, uy] = at(1, a), along = px * ux + py * uy;
      return [cx + px + ux * along * .7, cy + py + uy * along * .7];
    });
    d += 'M' + ring.map((p, i) => { const q = ring[(i + 1) % 7]; return (i ? '' : `${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}`) + (i ? `Q${n(p[0])} ${n(p[1])} ${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}` : ''); }).join('') + `Q${n(ring[0][0])} ${n(ring[0][1])} ${n((ring[0][0] + ring[1][0]) / 2)} ${n((ring[0][1] + ring[1][1]) / 2)}Z`;
  }
  return d;
}

// The parts of an iris that never change are baked into small images by bake.mjs, because repainting
// thousands of vector fibres sixty times a second is too much for an ordinary laptop.
export const baked = name => `data:image/webp;base64,${readFileSync(new URL(`./baked/${name}.webp`, import.meta.url), 'base64')}`;

export function irisDefs(id, hue) {
  const h = HUES[hue];
  return `<radialGradient id="${id}d" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset=".33" stop-color="${h.data[2]}"/><stop offset=".55" stop-color="${h.data[1]}"/><stop offset=".8" stop-color="${h.data[0]}"/><stop offset=".93" stop-color="${h.data[1]}"/><stop offset="1" stop-color="${h.data[2]}" stop-opacity=".25"/></radialGradient>
<radialGradient id="${id}p"><stop offset=".84" stop-color="#030406"/><stop offset="1" stop-color="#030406" stop-opacity="0"/></radialGradient>`;
}

// pupilAnim: optional <animate> that dilates the pupil
export function iris(id, hue, { quiet, busy }, { gold = '', pupilAnim = '' } = {}) {
  return `<image href="${baked(`iris-${hue}`)}" x="-102" y="-102" width="204" height="204"/>
<path d="${quiet}" fill="${HUES[hue].ring}" fill-opacity=".5"/><path d="${busy}" fill="url(#${id}d)" fill-opacity=".93"/>
${gold ? `<path d="${gold}" fill="#ffc343" stroke="#7a3d02" stroke-opacity=".5" stroke-width=".4"/>` : ''}
<circle r="37" fill="url(#${id}p)">${pupilAnim}</circle>`;
}
