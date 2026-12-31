// Draws every picture on the profile into art/.
//   node eye/draw.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { hero, pair } from './eyes.mjs';
import { panel } from './scenes.mjs';
import { projects, hello } from './projects.mjs';

const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const seen = read('./seen.json'), noticed = read('./noticed.json');
const out = new URL('../art/', import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, s) => writeFileSync(new URL(`${name}.svg`, out), s);

for (const small of [false, true]) {
  const size = small ? '-small' : '';
  save(`eyes${size}`, hero(seen, noticed, { small }));
  save(`eyes${size}-still`, hero(seen, noticed, { small, still: true }));
}

const { blue } = pair(seen, noticed, true);
const all = [...projects, hello(noticed)];
all.forEach((p, i) => {
  for (const small of [false, true]) {
    const o = { small, art: blue, first: i === 0, final: i === all.length - 1 }, name = p.id + (small ? '-small' : '');
    save(name, panel(p, o));
    if (p.scene === 'real') save(`${name}-still`, panel(p, { ...o, still: true })); // the only panel that moves without CSS
  }
});
