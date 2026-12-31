// The pair of eyes at the top of the page.
import { n, lerp, words, measure, svg } from './kit.mjs';
import { iris, irisDefs, dayFibres, hourFibres, flecks, HUES } from './iris.mjs';

export const TURN = 365; // hellos it takes to turn the blue eye gold

export const second = noticed => noticed.length >= TURN ? 'gold' : 'blue';

// Wide awake for two days after a commit, then slowly heavier. Never quite shut.
export function openness(days, today = days.at(-1)[0]) {
  const last = days.findLast(d => d[1]);
  const idle = last ? (Date.parse(today) - Date.parse(last[0])) / 864e5 : 90;
  return idle <= 2 ? 1 : 1 - Math.pow(Math.min(1, (idle - 2) / 58), .6) * .5;
}

// [seconds, look x, look y, how open]. They glance about, read the line below, and come back to you.
const LOOK = [
  [0, 0, 0, 1], [2.9, 1, 0, 1], [2.97, -42, -7, 1.03], [4.1, -41, -7, 1.03], [4.18, 40, -3, 1], [5.4, 41, -3, 1],
  [5.52, 34, 0, 0], [5.6, 6, 0, 0], [5.82, 0, 0, 1], [8.6, 0, 1, 1], [8.7, -40, 34, .72], [9.2, -40, 34, .72], [9.26, -17, 35, .72],
  [9.7, -17, 35, .72], [9.76, 9, 35, .72], [10.2, 9, 35, .72], [10.26, 34, 34, .72], [10.95, 34, 34, .72], [11.06, 24, 20, 0], [11.12, 6, 4, 0],
  [11.34, 0, 0, 1], [13.2, 0, 0, 1], [13.29, 0, 0, 0], [13.42, 0, 0, .95], [13.5, 0, 0, 0], [13.72, 0, 0, 1], [16, 0, 0, 1],
];
const DUR = 16;
const TIMES = LOOK.map(k => String(Math.round(k[0] / DUR * 1e4) / 1e4)).join(';');
const anim = (attr, values) => `<animate attributeName="${attr}" dur="${DUR}s" repeatCount="indefinite" keyTimes="${TIMES}" values="${values.join(';')}"/>`;
const gaze = k => `<animateTransform attributeName="transform" type="translate" dur="${DUR}s" repeatCount="indefinite" keyTimes="${TIMES}" values="${LOOK.map(l => `${n(l[1] * k)} ${n(l[2] * k)}`).join(';')}"/>`;

const slide = open => `<animateTransform attributeName="transform" type="translate" dur="${DUR}s" repeatCount="indefinite" keyTimes="${TIMES}" values="${LOOK.map(l => `0 ${n((1 - Math.min(1, l[3]) * open) * 96)}`).join(';')}"/>`;

// Lids are curves between two fixed corners. m = -1 mirrors for the other eye.
const LOW = 104, HIGH = -110;
export const O = m => `${-170 * m} -8`, I = m => `${166 * m} 17`;
const upper = (m, o, lift = 0) => { const u = lerp(LOW, HIGH, o) - lift; return `C${-104 * m} ${n(u - 4)} ${60 * m} ${n(u * 1.03 + 6)} ${I(m)}`; };
const upperBack = (m, o, lift) => { const u = lerp(LOW, HIGH, o) - lift; return `C${60 * m} ${n(u * 1.03 + 6)} ${-104 * m} ${n(u - 4)} ${O(m)}`; };
const lowerBack = (m, drop = 0) => `C${72 * m} ${LOW + drop + 2} ${-100 * m} ${LOW + drop} ${O(m)}`;
const opening = (m, o) => `M${O(m)}${upper(m, o)}${lowerBack(m)}Z`;
export const lid = (m, o) => `M${O(m)}${upper(m, o)}${upperBack(m, o, 7)}Z`;
export const crease = (m, o) => `M${-150 * m} -34C${-96 * m} ${n(lerp(-34, HIGH - 32, .55 + .45 * o))} ${54 * m} ${n(lerp(-30, HIGH - 30, .55 + .45 * o))} ${146 * m} -22`;

export function eye({ id, hue, art, x, y, s, m, open, still }) {
  const o = LOOK.map(k => k[3] * open);
  const a = f => still ? '' : anim('d', o.map(v => f(m, v)));
  return {
    defs: `${irisDefs(id, hue)}<clipPath id="${id}c"><path d="${opening(m, open)}">${a(opening)}</path></clipPath>
<radialGradient id="${id}u" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(0 74) scale(196 160)"><stop offset=".62" stop-opacity="0"/><stop offset=".8" style="stop-opacity:calc(var(--shade)*.35)"/><stop offset="1" style="stop-opacity:var(--shade)"/></radialGradient>
<radialGradient id="${id}w" gradientUnits="userSpaceOnUse" cx="0" cy="6" r="170"><stop offset=".35" style="stop-color:var(--white)"/><stop offset="1" style="stop-color:var(--white2)"/></radialGradient>
<radialGradient id="${id}g"><stop stop-color="${HUES[hue].glow}" style="stop-opacity:var(--glow)"/><stop offset="1" stop-color="${HUES[hue].glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}l" gradientUnits="userSpaceOnUse" x1="-170" x2="170"><stop style="stop-color:var(--lid)" stop-opacity=".1"/><stop offset=".3" style="stop-color:var(--lid)"/><stop offset=".7" style="stop-color:var(--lid)"/><stop offset="1" style="stop-color:var(--lid)" stop-opacity=".1"/></linearGradient>`,
    body: `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="196" ry="126" fill="url(#${id}g)"/>
<g clip-path="url(#${id}c)"><rect x="-175" y="-110" width="350" height="220" fill="url(#${id}w)"/>
<g>${still ? '' : gaze(1)}<g transform="scale(.9)">${art}</g></g>
<g>${still ? '' : gaze(.55)}<g transform="translate(-27 -31) rotate(-7) skewX(-5)" fill="#fff4d6"><path d="M-13 -13h11.6v11.6h-11.6zM1.4 -13h11.6v11.6h-11.6zM-13 1.4h11.6v11.6h-11.6zM1.4 1.4h11.6v11.6h-11.6z" fill-opacity=".95"/></g></g>
<g transform="translate(0 ${n((1 - open) * 96)})">${still ? '' : slide(open)}<rect x="-180" y="-330" width="360" height="460" fill="url(#${id}u)"/></g></g>
<path d="${lid(m, open)}" fill="url(#${id}l)">${a(lid)}</path>
<path d="${crease(m, open)}" fill="none" stroke="url(#${id}l)" stroke-opacity=".34" stroke-width="1.6" stroke-linecap="round">${a(crease)}</path>
<path d="M${I(m)}${lowerBack(m)}" fill="none" stroke="url(#${id}l)" stroke-opacity=".6" stroke-width="1.5"/></g>`,
  };
}

const dilate = still => still ? '' : `<animate attributeName="r" dur="${DUR}s" repeatCount="indefinite" keyTimes="0;.18;.19;.36;.42;.54;.56;.7;.78;1" values="37;37;34;34;42;40;35;35;43;37" calcMode="spline" keySplines="${Array(9).fill('.4 0 .2 1').join(';')}"/>`;

export function pair(seen, noticed, still) {
  const names = noticed.map(p => p.who), opts = { pupilAnim: dilate(still) };
  return {
    gold: iris('G', 'gold', dayFibres(seen.days), opts),
    blue: iris('B', second(noticed), hourFibres(seen.minutes), { ...opts, gold: names.length < TURN ? flecks(names) : '' }),
  };
}

export function hero(seen, noticed, { small, still }) {
  const open = openness(seen.days), art = pair(seen, noticed, still);
  const g = small ? { w: 380, h: 292, y: 82, s: .52, x: [96, 284], size: 47, lines: ['I build things', 'that notice.'], base: [204, 254] }
    : { w: 880, h: 384, y: 142, s: 1.12, x: [222, 658], size: 69, lines: ['I build things that notice.'], base: [340] };
  const l = eye({ id: 'G', hue: 'gold', art: art.gold, x: g.x[0], y: g.y, s: g.s, m: 1, open, still });
  const r = eye({ id: 'B', hue: second(noticed), art: art.blue, x: g.x[1], y: g.y, s: g.s, m: -1, open, still });
  // The o in "notice" looks where they look.
  const last = g.lines.at(-1), x0 = (g.w - measure(last, g.size, 500)) / 2;
  const ox = x0 + measure(last.slice(0, last.indexOf('notice') + 1), g.size, 500) + .282 * g.size, oy = g.base.at(-1) - .23 * g.size;
  const text = g.lines.map((s, i) => words(s, (g.w - measure(s, g.size, 500)) / 2, g.base[i], g.size, 500, 'ink')).join('');
  return svg(g.w, g.h, 'Two eyes, one gold and one blue, looking around. I build things that notice.', '',
    `<defs>${l.defs}${r.defs}</defs>${l.body}${r.body}${text}<g transform="translate(${n(ox)} ${n(oy)})"><circle class="gold" r="${n(g.size * .068)}">${still ? '' : gaze(g.size * .0011)}</circle></g>`);
}
