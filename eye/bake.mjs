// Bakes the unchanging iris texture into eye/baked/*.webp. Only needed again if these colours or shapes change.
//   CHROME=/path/to/chrome node eye/bake.mjs
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pt, rng } from './kit.mjs';
import { HUES, sliver, petal } from './iris.mjs';

const stops = list => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const wrap = (r, px, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-r} ${-r} ${2 * r} ${2 * r}" width="${px}" height="${px}"><defs>${defs}</defs>${body}</svg>`;

function irisTexture(hue) {
  const h = HUES[hue], r = rng('texture-' + hue), light = ['', '', ''], dark = ['', '', ''];
  for (let i = 0; i < 560; i++) {
    const a = i / 560 * 360 + r() * 1.2, r0 = 33 + r() * 24, r1 = Math.min(98, r0 + 16 + r() * 46);
    (i % 3 ? light : dark)[i % 3 ? i % 3 : i / 3 % 3] += sliver(a, r0, r1, (r() - .5) * 8, i % 3 ? .6 : .85);
  }
  let coll = '', crypts = '';
  for (let i = 0; i <= 120; i++) coll += (i ? 'L' : 'M') + pt(50 + (i % 2 ? 3.4 : -1.5) + r() * 3, i * 3);
  for (let i = 0; i < 22; i++) crypts += petal(r() * 360, 50 + r() * 8, 64 + r() * 18, 1.4 + r() * 2.2);
  const set = (s, c, o) => s.map((d, i) => `<path d="${d}" fill="${c}" fill-opacity="${o[i]}"/>`).join('');
  return wrap(102, 480,
    `<radialGradient id="b">${stops([[.25, h.base[0]], [.55, h.base[1]], [.86, h.base[2]], [1, h.base[3]]])}</radialGradient><radialGradient id="e">${stops([[.8, '#000', 0], [.93, '#000', .42], [1, '#000', .85]])}</radialGradient>`,
    `<circle r="100" fill="url(#b)"/>${set(dark, h.dark, [.6, .5, .45])}${set(light, h.light, [.4, .4, .3])}<path d="${crypts}" fill="${h.dark}" fill-opacity=".34"/><path d="${coll}Z" fill="none" stroke="${h.ring}" stroke-opacity=".32" stroke-width="1.1" stroke-linejoin="round"/><circle r="100" fill="url(#e)"/>`);
}

function ringTexture(hue) {
  const h = HUES[hue], r = rng('ring-' + hue);
  let pale = '', deep = '', long = '';
  for (let i = 0; i < 390; i++) {
    const a = i / 390 * 360 + r(), r0 = 97 + r() * 6, r1 = 110 + r() * 26, b = (r() - .5) * 3;
    if (i % 3 === 0) deep += sliver(a, r0, r1, b, 1.1); else if (i % 3 === 1) pale += sliver(a, r0, r1, b, .9); else long += petal(a, 98, r1 + 1, .62);
  }
  return wrap(140, 540, `<radialGradient id="b">${stops([[.68, h.base[0]], [.84, h.base[1]], [.95, h.base[2]], [1, h.base[3]]])}</radialGradient>`,
    `<circle r="138" fill="url(#b)"/><path d="${deep}" fill="${h.dark}" fill-opacity=".55"/><path d="${pale}" fill="${h.light}" fill-opacity=".55"/><path d="${long}" fill="${h.data[1]}" fill-opacity=".74"/>`);
}

const jobs = Object.fromEntries(Object.keys(HUES).flatMap(hue => [[`iris-${hue}`, irisTexture(hue)], [`ring-${hue}`, ringTexture(hue)]]));
const page = `<script>(async()=>{const jobs=${JSON.stringify(jobs)};for(const [name,svg] of Object.entries(jobs)){const i=new Image;i.src='data:image/svg+xml,'+encodeURIComponent(svg);await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);await fetch('/'+name,{method:'POST',body:await new Promise(r=>c.toBlob(r,'image/webp',.82))})}fetch('/done',{method:'POST'})})()</script>`;
const out = new URL('./baked/', import.meta.url);
mkdirSync(out, { recursive: true });
const server = createServer(async (req, res) => {
  if (req.method === 'GET') return res.writeHead(200, { 'content-type': 'text/html' }).end(page);
  const parts = [];
  for await (const p of req) parts.push(p);
  res.end();
  const name = req.url.slice(1);
  if (jobs[name]) { writeFileSync(new URL(`${name}.webp`, out), Buffer.concat(parts)); console.log(name, Buffer.concat(parts).length); }
  if (name === 'done') { chrome.kill(); process.exit(); }
}).listen(0, '127.0.0.1', () => {
  chrome = spawn(process.env.CHROME, ['--headless=new', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'bake-'))}`, `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' });
});
let chrome;
setTimeout(() => { console.error('Chrome did not answer'); chrome?.kill(); process.exit(1); }, 40000);
