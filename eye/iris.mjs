// The instrument the eyes are built from, after the pair on aafi.pages.dev: a lens in a bezel, and an iris of fine rings.
// Every bright mark in an iris is a real day, commit or visitor.
import { n, at, rng, lerp } from './kit.mjs';

export const HUES = {
  gold: { iris: ['#4b3717', '#32240f', '#1f160a', '#0c0804'], line: '#a98549', soft: '#d3b27a', lit: '#ffc45e', hot: '#fff3d6', glow: '#ffb13d' },
  blue: { iris: ['#2b3d5a', '#1b2a42', '#111a2a', '#060a12'], line: '#64748b', soft: '#a3b4ca', lit: '#7dd3fc', hot: '#effaff', glow: '#38bdf8' },
};

export const R = { rim: 124, track: 116, glass: 108, iris: 72, in: 33, out: 61, pupil: 19 };

const f = v => String(Math.round(v * 100) / 100);
const ray = (a, r0, r1) => `M${at(r0, a).map(f).join(' ')}L${at(r1, a).map(f).join(' ')}`;
// A dashed ring whose dashes meet up exactly: `count` repeats of a pattern that adds up to `length`.
const dashed = (r, pattern, length, count, attrs, inner = '') => `<circle r="${r}" fill="none" pathLength="${length * count}" stroke-dasharray="${pattern}" ${attrs}>${inner}</circle>`;

// Quiet days are short marks around the pupil. Busy days reach for the edge.
export function dayMarks(days) {
  const max = Math.max(...days.map(d => d[1]), 1);
  let quiet = '', busy = '';
  days.forEach(([, count], i) => {
    const a = -90 + (i + 1) / days.length * 360;
    if (count) busy += ray(a, R.in, lerp(43, R.out, Math.pow(count / max, .38))); else quiet += ray(a, 27, 29.5);
  });
  return { quiet, busy, fine: .24, width: 1.3 };
}

// A 24-hour clock with midnight at the top. Marks reach further where commits crowd together.
export function hourMarks(minutes) {
  const near = m => minutes.reduce((s, o) => { const d = Math.min(Math.abs(o - m), 1440 - Math.abs(o - m)); return s + Math.exp(-d * d / 1800); }, 0);
  const crowd = minutes.map(near), max = Math.max(...crowd, 1);
  let quiet = '', busy = '';
  for (let i = 0; i < 144; i++) quiet += ray(-90 + i / 144 * 360, 27, 29.5);
  minutes.forEach((m, i) => { busy += ray(-90 + m / 1440 * 360, R.in, lerp(40, R.out, Math.pow(crowd[i] / max, .7))); });
  return { quiet, busy, fine: .5, width: .8 };
}

// One gold fleck per person who said hi. Where it lands depends only on their name.
export function flecks(names) {
  const crowd = lerp(1, .6, Math.min(1, names.length / 365)); // smaller as they fill up
  return names.map(who => {
    const r = rng(who), a = r() * 360, [x, y] = at(36 + r() * 26, a), size = (1.7 + r() * 1.1) * crowd;
    return `M${f(x - size)} ${f(y)}a${f(size)} ${f(size)} 0 1 0 ${f(size * 2)} 0a${f(size)} ${f(size)} 0 1 0 ${f(-size * 2)} 0Z`;
  }).join('');
}

export function irisDefs(id, hue) {
  const h = HUES[hue];
  return `<radialGradient id="${id}i">${[0, .45, .8, 1].map((o, i) => `<stop offset="${o}" stop-color="${h.iris[i]}"/>`).join('')}</radialGradient>
<radialGradient id="${id}h"><stop offset=".6" stop-color="${h.glow}" stop-opacity=".26"/><stop offset="1" stop-color="${h.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}d" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R.out}"><stop offset=".54" stop-color="${h.lit}"/><stop offset="1" stop-color="${h.hot}"/></radialGradient>
<radialGradient id="${id}s"><stop stop-color="${h.glow}" stop-opacity=".75"/><stop offset="1" stop-color="${h.glow}" stop-opacity="0"/></radialGradient>`;
}

const spin = (dur, to) => `<animateTransform attributeName="transform" type="rotate" from="0" to="${to}" dur="${dur}s" repeatCount="indefinite"/>`;

// `pupil` and `glint` shift the pupil and its reflections, so the eye has depth as it turns. `tighten`, `brighten` and `glow` are how it focuses.
export function iris(id, hue, { quiet, busy, fine, width }, { gold = '', still = false, pupil = '', glint = '', tighten = '', brighten = '', glow = '' } = {}) {
  const h = HUES[hue], spokes = Array.from({ length: 12 }, (_, i) => ray(i * 30, R.in, R.out)).join('');
  return `<circle r="92" fill="url(#${id}h)">${glow}</circle><circle r="${R.iris}" fill="url(#${id}i)" stroke="${h.line}" stroke-width="1.5"/>
${dashed(66, '8 6', 14, 30, `stroke="${h.soft}" stroke-width=".9" stroke-opacity=".85"`, still ? '' : spin(75, 360))}
${dashed(47, '16 10 4 10', 40, 8, `stroke="${h.soft}" stroke-width=".7" stroke-opacity=".5"`, still ? '' : spin(50, -360))}
<path d="${spokes}" stroke="${h.soft}" stroke-width=".6" stroke-opacity=".4"/>
<path d="${quiet}" stroke="${h.soft}" stroke-width="${fine}" stroke-opacity=".7"/><path d="${busy}" stroke="url(#${id}d)" stroke-width="${width}"/>
${gold ? `<path d="${gold}" fill="#ffc343" stroke="#140c02" stroke-width=".5"/>` : ''}
<g>${pupil}<circle r="${R.pupil}" fill="#010204" stroke="${h.glow}" stroke-opacity=".6" stroke-width="1.4">${tighten}</circle><circle r="11" fill="url(#${id}s)"/><circle r="3.4" fill="${h.lit}">${brighten}</circle></g>
<g fill="#fff">${glint}<circle cx="13" cy="-13" r="3.9"/><circle cx="-10.5" cy="10.5" r="1.7" fill-opacity=".6"/></g>`;
}

// The body of the lens. It is dark on both of GitHub's themes, so only the rim and the marks outside it change colour.
export const bezelDefs = id => `<clipPath id="${id}c"><circle r="${R.glass - .5}"/></clipPath>
<radialGradient id="${id}g"><stop stop-color="#0c121c"/><stop offset=".65" stop-color="#070a10"/><stop offset=".92" stop-color="#030509"/><stop offset="1" stop-color="#010204"/></radialGradient>`;

export function bezel(id, hue, inside, { edge = '#253147' } = {}) {
  return `<circle r="${R.rim}" fill="#090d14" style="stroke:var(--rim)" stroke-width="1.4"/>
${dashed(R.track, '16 8 4 8', 36, 20, `stroke="${HUES[hue].line}" stroke-width=".9" stroke-opacity=".75"`)}
<path d="M0 131V119M131 0H119M-131 0H-119" style="stroke:var(--tick)" stroke-width="1.7" stroke-linecap="round"/><path class="top" d="M0 -131V-119" style="stroke:var(--${hue})" stroke-width="2.4" stroke-linecap="round"/>
<circle r="${R.glass}" fill="url(#${id}g)"/><g clip-path="url(#${id}c)">${inside}</g><circle class="edge" r="${R.glass}" fill="none" stroke="${edge}" stroke-width="1.3"/>`;
}

// Two shutter plates stand in for eyelids. They meet on a shallow curve a little below the middle.
const SEAM = 24, SEAL = 'M-122 0Q0 22 122 0';
export const shut = { upper: o => lerp(SEAM, -124, o), lower: o => lerp(SEAM, 112, o) };
export const shutterDefs = id => `<linearGradient id="${id}u" x2="0" y2="1"><stop offset=".45" stop-color="#0b1018"/><stop offset="1" stop-color="#1d2738"/></linearGradient><linearGradient id="${id}l" x2="0" y2="1"><stop stop-color="#18202f"/><stop offset=".5" stop-color="#0b1018"/></linearGradient>`;
export const shutter = (id, hue, open, moveUpper = '', moveLower = '') => `<g transform="translate(0 ${n(shut.lower(open))})">${moveLower}<path d="${SEAL}V250H-122Z" fill="url(#${id}l)"/><path d="${SEAL}" fill="none" stroke="${HUES[hue].line}" stroke-width="1.2" stroke-opacity=".8"/></g>
<g transform="translate(0 ${n(shut.upper(open))})">${moveUpper}<path d="${SEAL}V-250H-122Z" fill="url(#${id}u)"/><path d="${SEAL}" fill="none" stroke="${HUES[hue].soft}" stroke-width="1.6"/></g>`;
