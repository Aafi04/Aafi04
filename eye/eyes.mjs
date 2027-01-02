// The pair of eyes at the top of the page.
import { n, words, measure, svg } from './kit.mjs';
import { iris, irisDefs, dayMarks, hourMarks, flecks, bezel, bezelDefs, shutter, shutterDefs, shut } from './iris.mjs';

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
  [0, 0, 0, 1], [2.9, 1, 0, 1], [2.97, -28, -5, 1], [4.1, -27, -5, 1], [4.18, 27, -2, 1], [5.4, 28, -2, 1],
  [5.52, 23, 0, 0], [5.6, 4, 0, 0], [5.82, 0, 0, 1], [8.6, 0, 1, 1], [8.7, -23, 20, .74], [9.2, -23, 20, .74], [9.26, -11, 22, .74],
  [9.7, -11, 22, .74], [9.76, 6, 22, .74], [10.2, 6, 22, .74], [10.26, 21, 21, .74], [10.95, 21, 21, .74], [11.06, 15, 12, 0], [11.12, 4, 3, 0],
  [11.34, 0, 0, 1], [13.2, 0, 0, 1], [13.29, 0, 0, 0], [13.42, 0, 0, .95], [13.5, 0, 0, 0], [13.72, 0, 0, 1], [16, 0, 0, 1],
];
const DUR = 16;
const TIMES = LOOK.map(k => String(Math.round(k[0] / DUR * 1e4) / 1e4)).join(';');
const slide = at => `<animateTransform attributeName="transform" type="translate" dur="${DUR}s" repeatCount="indefinite" keyTimes="${TIMES}" values="${LOOK.map(at).join(';')}"/>`;
const gaze = k => slide(l => `${n(l[1] * k)} ${n(l[2] * k)}`);
const dilate = `<animate attributeName="r" dur="${DUR}s" repeatCount="indefinite" keyTimes="0;.18;.19;.36;.42;.54;.56;.7;.78;1" values="20;20;18;18;23;22;18.5;18.5;23.5;20" calcMode="spline" keySplines="${Array(9).fill('.4 0 .2 1').join(';')}"/>`;

export function pair(seen, noticed, still) {
  const names = noticed.map(p => p.who), opts = still ? { still } : { dilate, pupil: gaze(.2), glint: gaze(.34) };
  return {
    gold: iris('G', 'gold', dayMarks(seen.days), opts),
    blue: iris('B', second(noticed), hourMarks(seen.minutes), { ...opts, gold: names.length < TURN ? flecks(names) : '' }),
  };
}

function eye({ id, hue, art, x, y, s, open, still }) {
  const lids = still ? [] : [shut.upper, shut.lower].map(at => slide(l => `0 ${n(at(l[3] * open))}`));
  return {
    defs: irisDefs(id, hue) + bezelDefs(id) + shutterDefs(id),
    body: `<g transform="translate(${x} ${y}) scale(${s})">${bezel(id, hue, `<g>${still ? '' : gaze(1)}${art}</g>${shutter(id, hue, open, ...lids)}`, { still })}</g>`,
  };
}

export function hero(seen, noticed, { small, still }) {
  const open = openness(seen.days), art = pair(seen, noticed, still);
  const g = small ? { w: 380, h: 302, y: 90, s: .66, x: [98, 282], size: 47, lines: ['I build things', 'that notice.'], base: [228, 278] }
    : { w: 880, h: 388, y: 139, s: 1.02, x: [222, 658], size: 66, lines: ['I build things that notice.'], base: [350] };
  const l = eye({ id: 'G', hue: 'gold', art: art.gold, x: g.x[0], y: g.y, s: g.s, open, still });
  const r = eye({ id: 'B', hue: second(noticed), art: art.blue, x: g.x[1], y: g.y, s: g.s, open, still });
  // The o in "notice" looks where they look.
  const last = g.lines.at(-1), x0 = (g.w - measure(last, g.size, 500)) / 2;
  const ox = x0 + measure(last.slice(0, last.indexOf('notice') + 1), g.size, 500) + .282 * g.size, oy = g.base.at(-1) - .23 * g.size;
  const text = g.lines.map((s, i) => words(s, (g.w - measure(s, g.size, 500)) / 2, g.base[i], g.size, 500, 'ink')).join('');
  return svg(g.w, g.h, 'Two eyes, one gold and one blue, looking around. I build things that notice.', '',
    `<defs>${l.defs}${r.defs}</defs>${l.body}${r.body}${text}<g transform="translate(${n(ox)} ${n(oy)})"><circle class="gold" r="${n(g.size * .068)}">${still ? '' : gaze(g.size * .0016)}</circle></g>`);
}
