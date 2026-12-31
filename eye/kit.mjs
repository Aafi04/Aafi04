// Small drawing helpers. No dependencies, so the Action has nothing to install.
import { readFileSync } from 'node:fs';

const FONT = JSON.parse(readFileSync(new URL('./type.json', import.meta.url), 'utf8')); // Jost, as outlines (OFL)

export const n = v => String(Math.round(v * 10) / 10);
export const lerp = (a, b, t) => a + (b - a) * t;

export function rng(seed) {
  let a = 0;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) + 1013904223 | 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export const at = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
export const pt = (r, deg) => at(r, deg).map(n).join(' ');

export function measure(s, size, w = 400) {
  const f = FONT[w];
  let x = 0;
  [...s].forEach((c, i, all) => { x += (f.g[c] || f.g['?'])[0] + (f.k[c + all[i + 1]] || 0); });
  return x * size / f.upm;
}

// Text as one path, so it looks the same everywhere and needs no font.
export function outline(s, x, y, size, w = 400) {
  const f = FONT[w], k = size / f.upm;
  let d = '';
  [...s].forEach((c, i, all) => {
    const [adv, path] = f.g[c] || f.g['?'];
    d += path.replace(/([MLQCHVZ])([^MLQCHVZ]*)/g, (_, cmd, args) => {
      const v = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
      if (cmd === 'H') return 'H' + n(x + v[0] * k);
      if (cmd === 'V') return 'V' + n(y - v[0] * k);
      return cmd + v.map((q, j) => n(j % 2 ? y - q * k : x + q * k)).join(' ');
    });
    x += (adv + (f.k[c + all[i + 1]] || 0)) * k;
  });
  return d;
}

const fill = (s, size, w, width) => {
  const lines = [''];
  for (const word of s.split(' ')) {
    const next = lines.at(-1) ? lines.at(-1) + ' ' + word : word;
    if (measure(next, size, w) <= width) lines[lines.length - 1] = next; else lines.push(word);
  }
  return lines;
};

// Wrap, then narrow until just before it needs another line, so no word is left on its own.
export function wrap(s, size, w, width) {
  const count = fill(s, size, w, width).length;
  let best = width;
  while (best > width * .6 && fill(s, size, w, best - 6).length === count) best -= 6;
  return fill(s, size, w, best);
}

export const words = (s, x, y, size, w, cls) => `<path class="${cls}" d="${outline(s, x, y, size, w)}"/>`;

// Colours for whatever sits directly on GitHub's page. An SVG in an <img> follows the page's own light or dark theme.
export const THEME = `:root{--ink:#1f2328;--dim:#59636e;--gold:#a86200;--blue:#0a62a8;--path:#b9c2cc;--lid:#1f2328;--white:#f4f6f9;--white2:#c9d2dd;--glow:.13;--shade:.42}
@media (prefers-color-scheme:dark){:root{--ink:#f0f6fc;--dim:#9198a1;--gold:#ffc45e;--blue:#86cdf5;--path:#3d4754;--lid:#93a1b3;--white:#2a3444;--white2:#111824;--glow:.24;--shade:.62}}
.ink{fill:var(--ink)}.dim{fill:var(--dim)}.gold{fill:var(--gold)}.blue{fill:var(--blue)}`;

export const svg = (w, h, title, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><style>${THEME}${css}</style>${body}</svg>\n`;
