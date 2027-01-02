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

// They glance about, lock on to you, read the line below, and come back. [seconds, x, y]
const GAZE = [[0, 0, 0], [2.9, 0, 0], [3.2, -27, -5], [4.1, -27, -5], [4.42, 27, -2], [5.4, 27, -2], [5.72, 0, 0], [8.6, 0, 0], [8.9, -22, 19], [9.25, -22, 19],
  [9.45, -10, 21], [9.7, -10, 21], [9.9, 6, 21], [10.2, 6, 21], [10.4, 21, 20], [10.95, 21, 20], [11.27, 0, 0], [16, 0, 0]];
// [seconds, how open]
const LIDS = [[0, 1], [5.42, 1], [5.52, 0], [5.58, 0], [5.8, 1], [8.6, 1], [8.9, .74], [10.97, .74], [11.06, 0], [11.12, 0], [11.34, 1], [13.2, 1], [13.29, 0], [13.42, .95], [13.5, 0], [13.72, 1], [16, 1]];
// [seconds, how focused]. As on the site, the pupil tightens and its light grows when they lock on.
const FOCUS = [[0, 0], [5.8, 0], [6.2, 1], [8.4, 1], [8.8, 0], [11.4, 0], [11.8, 1], [14.6, 1], [15.4, 0], [16, 0]];

const DUR = 16, SPRING = '.25 .2 .15 .95'; // the site's critically damped spring, as a curve
const timing = keys => `dur="${DUR}s" repeatCount="indefinite" calcMode="spline" keyTimes="${keys.map(k => Math.round(k[0] / DUR * 1e4) / 1e4).join(';')}" keySplines="${keys.slice(1).map(() => SPRING).join(';')}"`;
const slide = (keys, at) => `<animateTransform attributeName="transform" type="translate" ${timing(keys)} values="${keys.map(at).join(';')}"/>`;
const gaze = (k, inward = 0) => slide(GAZE, ([, x, y]) => `${n((x + inward) * k)} ${n(y * k)}`);
const focus = (attr, from, to) => `<animate attributeName="${attr}" ${timing(FOCUS)} values="${FOCUS.map(k => n(from + (to - from) * k[1])).join(';')}"/>`;
const INWARD = 2.5; // each eye turns in a little, so the pair looks at you and not past you

export function pair(seen, noticed, still) {
  const names = noticed.map(p => p.who);
  const opts = inward => still ? { still } : { pupil: gaze(.22, inward), glint: gaze(.45, inward), tighten: focus('r', 19, 13.5), brighten: focus('r', 3, 4.4), glow: focus('opacity', .6, 1) };
  return {
    gold: iris('G', 'gold', dayMarks(seen.days), opts(INWARD)),
    blue: iris('B', second(noticed), hourMarks(seen.minutes), { ...opts(-INWARD), gold: names.length < TURN ? flecks(names) : '' }),
  };
}

function eye({ id, hue, art, x, y, s, inward, open, still }) {
  const lids = still ? [] : [shut.upper, shut.lower].map(at => slide(LIDS, k => `0 ${n(at(k[1] * open))}`));
  return {
    defs: irisDefs(id, hue) + bezelDefs(id) + shutterDefs(id),
    body: `<g transform="translate(${x} ${y}) scale(${s})">${bezel(id, hue, `<g transform="translate(${inward} 0)">${still ? '' : gaze(1, inward)}${art}</g>${shutter(id, hue, open, ...lids)}`)}</g>`,
  };
}

export function hero(seen, noticed, { small, still }) {
  const open = openness(seen.days), art = pair(seen, noticed, still);
  const g = small ? { w: 380, h: 302, y: 90, s: .66, x: [98, 282], size: 47, lines: ['I build things', 'that notice.'], base: [228, 278] }
    : { w: 880, h: 388, y: 139, s: 1.02, x: [222, 658], size: 66, lines: ['I build things that notice.'], base: [350] };
  const l = eye({ id: 'G', hue: 'gold', art: art.gold, x: g.x[0], y: g.y, s: g.s, inward: INWARD, open, still });
  const r = eye({ id: 'B', hue: second(noticed), art: art.blue, x: g.x[1], y: g.y, s: g.s, inward: -INWARD, open, still });
  // The o in "notice" looks where they look.
  const last = g.lines.at(-1), x0 = (g.w - measure(last, g.size, 500)) / 2;
  const ox = x0 + measure(last.slice(0, last.indexOf('notice') + 1), g.size, 500) + .282 * g.size, oy = g.base.at(-1) - .23 * g.size;
  const text = g.lines.map((s, i) => words(s, (g.w - measure(s, g.size, 500)) / 2, g.base[i], g.size, 500, 'ink')).join('');
  return svg(g.w, g.h, 'Two eyes, one gold and one blue, looking around. I build things that notice.', '',
    `<defs>${l.defs}${r.defs}</defs>${l.body}${r.body}${text}<g transform="translate(${n(ox)} ${n(oy)})"><circle class="gold" r="${n(g.size * .068)}">${still ? '' : gaze(g.size * .0016)}</circle></g>`);
}
