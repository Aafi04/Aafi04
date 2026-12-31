// One lens per project. What you see in the pupil is what that project notices.
// Scenes live in a circle of radius 100. The inside of a pupil is dark in both themes, so they need only one palette.
import { n, rng, lerp, words, measure, outline, wrap, svg } from './kit.mjs';
import { baked, irisDefs } from './iris.mjs';
import { lid, crease, O } from './eyes.mjs';

const CORAL = '#ff7a66', GREEN = '#6fe0a8', GOLD = '#ffc45e', SKY = '#86cdf5';
const MONO = 'font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"';
// keyframes from [percent, css] pairs
const kf = (name, steps) => `@keyframes ${name}{${steps.map(([p, c]) => `${String(p).split(',').map(q => q + '%').join(',')}{${c}}`).join('')}}`;

function light() {
  const win = (x, y, cls) => `<g transform="translate(${x} ${y})"><rect class="${cls}" x="-40" y="-50" width="80" height="96"/><path d="M-40 -2H40M0 -50V46" stroke="#1a1019" stroke-width="3" opacity=".55"/><rect x="-42" y="-52" width="84" height="100" fill="none" stroke="#1a1019" stroke-width="5"/><rect x="-49" y="47" width="98" height="8" rx="4" fill="#eef4ff"/></g>`;
  const r = rng('snow');
  const snow = Array.from({ length: 20 }, () => { const t = 6 + r() * 7; return `<circle class="snow" cx="${n(r() * 200 - 100)}" cy="-104" r="${n(.8 + r() * 1.5)}" style="animation-duration:${n(t)}s;animation-delay:-${n(r() * t)}s"/>`; }).join('');
  const css = `.lit{fill:url(#w);animation:lit 15s infinite}.sim{fill:#41647f}.sim2{fill:#2c4358}.sim3{fill:#41647f;animation:sim 15s infinite}.me{animation:lit 15s infinite}.halo{animation:lit 15s infinite}
.arm{transform-origin:-11px 6px;animation:sip 5s ease-in-out infinite}.steam{animation:steam 2.6s ease-in-out infinite}.snow{animation:fall linear infinite}.knock{transform-origin:0 0;opacity:0;animation:knock 15s infinite}.knock.b{animation-delay:.35s}
.ring{animation:ring 15s infinite}
${kf('lit', [['0,49', 'opacity:1'], ['50,51', 'opacity:.15'], ['51.4', 'opacity:.7'], ['52,79', 'opacity:0'], ['80', 'opacity:.6'], ['81', 'opacity:.2'], ['82,100', 'opacity:1']])}
${kf('ring', [['0,50', 'opacity:1'], ['54,78', 'opacity:.42'], ['82,100', 'opacity:1']])}
${kf('sim', [['0,30', 'fill:#41647f'], ['32,100', 'fill:#22303f']])}
${kf('sip', [['0,30', 'transform:rotate(24deg)'], ['45,65', 'transform:rotate(0)'], ['80,100', 'transform:rotate(24deg)']])}
${kf('steam', [['0', 'opacity:0;transform:translateY(3px)'], ['50', 'opacity:.6'], ['100', 'opacity:0;transform:translateY(-5px)']])}
${kf('fall', [['100', 'transform:translate(-14px,212px)']])}
${kf('knock', [['0,64', 'opacity:0;transform:scale(.25)'], ['65', 'opacity:.9;transform:scale(.3)'], ['73,100', 'opacity:0;transform:scale(1.15)']])}`;
  const defs = `<pattern id="br" width="22" height="18" patternUnits="userSpaceOnUse"><path d="M0 0h20v7H0zM11 9h11v7H11zM0 9h9v7H0z" fill="#5a3541"/></pattern><linearGradient id="w" x2="0" y2="1"><stop stop-color="#ffe2a0"/><stop offset="1" stop-color="#f09a2c"/></linearGradient><radialGradient id="h"><stop offset=".3" stop-color="#ffb347" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>`;
  const body = `<rect x="-100" y="-100" width="200" height="200" fill="#4a2b36"/><rect x="-100" y="-100" width="200" height="200" fill="url(#br)"/>
${win(-106, -128, 'sim2')}${win(0, -128, 'sim')}${win(106, -128, 'sim2')}${win(-106, 0, 'sim3')}${win(106, 0, 'sim')}${win(-106, 128, 'sim')}${win(0, 128, 'sim2')}${win(106, 128, 'sim')}
<circle class="halo" r="98" fill="url(#h)"/><rect x="-40" y="-50" width="80" height="96" fill="#141a26"/>
<rect class="lit" x="-40" y="-50" width="80" height="96"/>
<g class="me" stroke="#2b160b" fill="#2b160b" stroke-linecap="round" stroke-linejoin="round">
<path d="M-26 3V45M-26 33H-8V45" fill="none" stroke-width="2.6"/><path d="M-14 4L-17 27" stroke-width="14"/><path d="M-16 29H3V44" fill="none" stroke-width="7.5"/><path d="M4 45h6" stroke-width="4"/>
<circle cx="-9" cy="-14" r="8.6"/><path d="M-19 -12c-3 -14 12 -18 18 -11l-3 4c-5 0 -8 2 -10 9z"/><path d="M-1 -14l3 3.4 -3 1.4z" stroke-width="1"/>
<g class="arm"><path d="M-11 6L-3 16L7 5" fill="none" stroke-width="5"/><path d="M4 -4h8v7a3 3 0 0 1 -3 3h-2a3 3 0 0 1 -3 -3z" stroke-width="1"/><path class="steam" d="M8 -8q-3 -3 0 -6t0 -6" fill="none" stroke-width="1.3"/></g>
<path d="M12 25H37M25 25V45" stroke-width="3"/><ellipse cx="26" cy="17" rx="7" ry="6"/><path d="M19 17l-5 -4M26 11v-2.5" stroke-width="2.4"/></g>
<rect x="-42" y="-52" width="84" height="100" fill="none" stroke="#1a1019" stroke-width="5"/><rect x="-49" y="47" width="98" height="8" rx="4" fill="#f6f9ff"/>
<g fill="none" stroke="${GOLD}" stroke-width="2.5"><circle class="knock" r="62"/><circle class="knock b" r="62"/></g><g fill="#fff" fill-opacity=".85">${snow}</g>`;
  return { css, defs, body };
}

function trace() {
  const rows = [['read_file', 0], ['web.search', 0], ['curl … | sh', 1], ['write_file', 0], ['run tests', 0], ['edit ~/.ssh', 1], ['git commit', 0], ['rm -rf ~', 1], ['send_email', 0]];
  const H = 27, N = rows.length, total = N * H;
  const list = past => [-1, 0, 1].map(k => rows.map(([t, bad], i) => {
    const y = (i + k * N) * H, c = past ? (bad ? CORAL : '#d9e8f5') : '#50647a';
    return `${past && bad ? `<rect x="-60" y="${y - 11}" width="134" height="22" rx="5" fill="${CORAL}" fill-opacity=".17"/>` : ''}<circle cx="-72" cy="${y}" r="${past && bad ? 5.5 : 3.6}" fill="${past && bad ? 'none' : c}" stroke="${c}" stroke-width="2"/><text x="-52" y="${y + 4.6}" fill="${c}">${t}</text>`;
  }).join('')).join('');
  const steps = [];
  for (let i = 0; i < N; i++) { const a = i / N * 100, hold = 100 / N * .7; steps.push([n(a) + ',' + n(a + hold), `transform:translateY(${-i * H}px)`]); }
  steps.push(['100', `transform:translateY(${-total}px)`]);
  const css = `.roll{animation:roll ${N * 1.5}s cubic-bezier(.5,0,.2,1) infinite}.head{animation:head 1.5s infinite}${kf('roll', steps)}${kf('head', [['0,60', 'opacity:.75'], ['80', 'opacity:1'], ['100', 'opacity:.75']])}`;
  const defs = `<clipPath id="past"><rect x="-100" y="-100" width="200" height="100"/></clipPath><clipPath id="next"><rect x="-100" y="0" width="200" height="100"/></clipPath><linearGradient id="sweep" x2="0" y2="1"><stop stop-color="${SKY}" stop-opacity="0"/><stop offset="1" stop-color="${SKY}" stop-opacity=".25"/></linearGradient>`;
  const body = `<rect x="-100" y="-100" width="200" height="200" fill="#08111d"/><path d="M-72 -100V100" stroke="#24364a" stroke-width="2"/>
<g ${MONO} font-size="14"><g clip-path="url(#next)"><g class="roll"><g transform="translate(0 13.5)">${list(false)}</g></g></g><g clip-path="url(#past)"><g class="roll"><g transform="translate(0 13.5)">${list(true)}</g></g></g></g>
<g class="head"><rect x="-100" y="-34" width="200" height="34" fill="url(#sweep)"/><path d="M-100 0H100" stroke="${SKY}" stroke-width="2.4"/><path d="M-86 -6l9 6 -9 6z" fill="${SKY}"/></g>`;
  return { css, defs, body };
}

function patch() {
  const bar = (y, bits, cls = '') => `<g class="${cls}">${bits.map(([x, w, c]) => `<rect x="${x}" y="${y - 4}" width="${w}" height="8" rx="4" fill="${c}"/>`).join('')}</g>`;
  const A = '#39465a', B = '#55708c', C = '#7a5f36', D = 12;
  const p = (name, steps) => kf(name, steps);
  const css = `.scan{animation:scan ${D}s infinite}.bad{animation:bad ${D}s infinite}.badbg,.strike,.good,.below,.tick,.t{animation:${D}s infinite}
.badbg{animation-name:badbg}.strike{stroke-dasharray:150;stroke-dashoffset:150;animation-name:strike}.good{animation-name:good}.below{animation-name:below}.t{animation-name:t}.tick{transform-origin:0 0;animation-name:tick}.tk{stroke-dasharray:60;animation:tk ${D}s infinite}
${p('scan', [['0', 'transform:translateY(-104px);opacity:1'], ['16', 'transform:translateY(-12px)'], ['22', 'transform:translateY(-12px)'], ['32', 'transform:translateY(104px);opacity:1'], ['33,100', 'transform:translateY(104px);opacity:0']])}
${p('bad', [['0,15', 'fill:#9fb2c6'], ['17,100', `fill:${CORAL}`]])}${p('badbg', [['0,15', 'opacity:0'], ['17,92', 'opacity:1'], ['96,100', 'opacity:0']])}
${p('strike', [['0,35', 'stroke-dashoffset:150'], ['40,100', 'stroke-dashoffset:0']])}
${p('good', [['0,40', 'opacity:0;transform:translateX(-14px)'], ['45,92', 'opacity:1;transform:none'], ['96,100', 'opacity:0;transform:none']])}
${p('below', [['0,39', 'transform:translateY(-22px)'], ['44,92', 'transform:none'], ['96,100', 'transform:translateY(-22px)']])}
${p('t', [['0,48', 'fill:#2a3646'], ['50,92', `fill:${GREEN}`], ['96,100', 'fill:#2a3646']])}
${p('tick', [['0,63', 'opacity:0;transform:scale(.6)'], ['66', 'opacity:1;transform:scale(1.06)'], ['68,91', 'opacity:1;transform:scale(1)'], ['95,100', 'opacity:0;transform:scale(1)']])}
${p('tk', [['0,65', 'stroke-dashoffset:60'], ['71,100', 'stroke-dashoffset:0']])}`;
  const defs = `<linearGradient id="sc" x2="0" y2="1"><stop stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}" stop-opacity=".28"/></linearGradient>`;
  const body = `<rect x="-100" y="-100" width="200" height="200" fill="#0d121b"/>
${bar(-84, [[-40, 34, C], [2, 40, A]])}${bar(-66, [[-62, 46, B], [-8, 64, A]])}${bar(-48, [[-50, 28, A], [-14, 58, A], [52, 22, C]])}${bar(-30, [[-50, 66, A], [24, 30, B]])}
<rect class="badbg" x="-100" y="-22" width="200" height="20" fill="${CORAL}" fill-opacity=".16"/><g ${MONO} font-size="12.6"><text class="bad" x="-76" y="-7.6">- createStatement()</text><path class="strike" d="M-62 -12H70" stroke="${CORAL}" stroke-width="1.8" fill="none"/>
<g class="good"><rect x="-100" y="0" width="200" height="20" fill="${GREEN}" fill-opacity=".17"/><text x="-76" y="14.4" fill="${GREEN}">+ prepareStatement(q)</text></g></g>
<g class="below">${bar(32, [[-50, 44, B], [2, 50, A]])}${bar(50, [[-62, 30, C], [-24, 60, A]])}</g>
<g>${[0, 1, 2, 3, 4, 5].map(i => `<circle class="t" cx="${-35 + i * 14}" cy="74" r="4.2" style="animation-delay:${n(i * .22)}s"/>`).join('')}</g>
<g class="scan"><rect x="-100" y="-30" width="200" height="30" fill="url(#sc)"/><path d="M-100 0H100" stroke="${GOLD}" stroke-width="2"/></g>
<g class="tick"><circle r="37" fill="#0d121b" stroke="${GREEN}" stroke-width="4"/><path class="tk" d="M-15 1L-4 12L16 -11" fill="none" stroke="${GREEN}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return { css, defs, body };
}

function schema() {
  const rows = ['order_id', 'customer_id', 'order_status'], D = 11;
  const mini = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-20" width="52" height="40" rx="5" fill="#122235" stroke="#2c4a66"/><path d="M-18 -10H12M-18 0H18M-18 10H6" stroke="#35587a" stroke-width="4" stroke-linecap="round"/></g>`;
  const mark = i => `<path class="ok" style="animation-delay:${n(i * .55)}s" d="M43 ${-23 + i * 23}l4 4 8 -9" fill="none" stroke="${GREEN}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const css = `.ok{animation:ok ${D}s infinite}.gh{animation:gh ${D}s infinite}.x{animation:x ${D}s infinite}.bar{animation:bar ${D}s infinite}.flow{stroke-dasharray:3 6;animation:flow 1s linear infinite}
${kf('ok', [['0,21', 'opacity:0'], ['23,94', 'opacity:1'], ['98,100', 'opacity:0']])}
${kf('bar', [['0,14', 'transform:translateY(0);opacity:0'], ['17', 'transform:translateY(0);opacity:1'], ['22', 'transform:translateY(0)'], ['25,27', 'transform:translateY(23px)'], ['30,32', 'transform:translateY(46px)'], ['36,50', 'transform:translateY(69px);opacity:1'], ['54,100', 'transform:translateY(69px);opacity:0']])}
${kf('gh', [['0', 'opacity:0'], ['4,38', 'opacity:1;transform:none'], ['40', 'transform:translateX(-4px)'], ['42', 'transform:translateX(4px)'], ['44', 'transform:translateX(-3px)'], ['46,54', 'opacity:1;transform:none'], ['64,100', 'opacity:0;transform:translateY(16px)']])}
${kf('x', [['0,38', 'opacity:0'], ['40,56', 'opacity:1'], ['63,100', 'opacity:0']])}${kf('flow', [['100', 'stroke-dashoffset:-9']])}`;
  const body = `<rect x="-100" y="-100" width="200" height="200" fill="#07111e"/>
<g fill="none" stroke="#3f7096" stroke-width="1.8"><path class="flow" d="M-62 -23C-84 -23 -84 -66 -92 -66"/><path class="flow" d="M62 0C84 0 80 -56 90 -58"/><path class="flow" d="M62 -23C92 -23 78 62 88 62"/></g>${mini(-94, -58)}${mini(96, -62)}${mini(92, 66)}${mini(-92, 62)}
<rect x="-62" y="-68" width="124" height="138" rx="9" fill="#0d1c2d" stroke="${SKY}" stroke-width="1.6"/><path d="M-62 -42V-59a9 9 0 0 1 9 -9H53a9 9 0 0 1 9 9V-42z" fill="${SKY}"/>
<g ${MONO} font-size="12.6"><text x="-52" y="-50.4" fill="#07111e" font-weight="700">orders</text>
<rect class="bar" x="-61" y="-38" width="122" height="22" fill="${SKY}" fill-opacity=".18"/>
${rows.map((t, i) => `<text x="-52" y="${-22.6 + i * 23}" fill="#cfe4f5">${t}</text>`).join('')}
<g class="gh"><rect x="-57" y="32" width="114" height="21" rx="4" fill="none" stroke="${CORAL}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="-52" y="46.6" fill="${CORAL}">loyalty_tier</text></g></g>
${[0, 1, 2].map(mark).join('')}<path class="x" d="M44 38l9 9M53 38l-9 9" stroke="${CORAL}" stroke-width="2.8" stroke-linecap="round"/>`;
  return { css, defs: '', body };
}

function air() {
  const r = rng('city');
  let blocks = '';
  for (let x = -150; x < 150; x += 34) for (let y = -150; y < 150; y += 28) { const w = 27 - r() * 3, h = 21 - r() * 3; if (r() > .06) blocks += `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`; }
  const clean = 'M-56 56C-86 28 -86 -28 -60 -52S-6 -82 22 -72Q46 -62 52 -34', fast = 'M-56 56L52 -34';
  const css = `.smog circle{animation:drift 9s ease-in-out infinite alternate}.go{stroke-dasharray:259 400;animation:go 9s cubic-bezier(.45,0,.4,1) infinite}.dot{stroke-dasharray:.1 700;animation:dot 9s cubic-bezier(.45,0,.4,1) infinite}.pin{transform-origin:52px -34px;animation:pin 9s infinite}
${kf('drift', [['0', 'transform:translate(-7px,5px)'], ['100', 'transform:translate(9px,-7px)']])}${kf('go', [['0,8', 'stroke-dashoffset:259'], ['68,92', 'stroke-dashoffset:0'], ['100', 'stroke-dashoffset:0']])}
${kf('dot', [['0,8', 'stroke-dashoffset:0'], ['68,100', 'stroke-dashoffset:-253']])}${kf('pin', [['0,66', 'transform:scale(1)'], ['71', 'transform:scale(1.35)'], ['77,100', 'transform:scale(1)']])}`;
  const blob = (x, y, q, o, d) => `<circle cx="${x}" cy="${y}" r="${q}" fill="url(#sm)" opacity="${o}" style="animation-delay:-${d}s"/>`;
  const defs = `<radialGradient id="sm"><stop stop-color="#e8674a"/><stop offset=".5" stop-color="#a9472f" stop-opacity=".62"/><stop offset="1" stop-color="#7a3222" stop-opacity="0"/></radialGradient>`;
  const body = `<rect x="-100" y="-100" width="200" height="200" fill="#0a131d"/><path d="${blocks}" fill="#16232f" transform="rotate(-18)"/><path d="M-110 88C-40 60 40 112 110 70" fill="none" stroke="#1b4a66" stroke-width="13"/>
<path d="${fast}" stroke="#93a4b5" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round" fill="none"/>
<g class="smog">${blob(4, 6, 62, .85, 0)}${blob(34, -4, 44, .7, 3)}${blob(-18, 30, 46, .7, 5)}${blob(14, 38, 38, .6, 7)}</g>
<path d="${clean}" fill="none" stroke="${GOLD}" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/><path class="go" d="${clean}" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/><path class="dot" d="${clean}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>
<circle cx="-56" cy="56" r="5" fill="#0a131d" stroke="${GOLD}" stroke-width="3"/><g class="pin"><path d="M52 -32c-9 -11 -12 -15 -12 -21a12 12 0 0 1 24 0c0 6 -3 10 -12 21z" fill="${GOLD}"/><circle cx="52" cy="-53" r="4.4" fill="#0a131d"/></g>`;
  return { css, defs, body };
}

// How bright a face is at (x, y), built from soft blobs.
function face(x, y) {
  const g = (cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
  const ax = Math.abs(x), head = 1 / (1 + Math.exp(((x / (y > 10 ? 56 - (y - 10) * .22 : 56)) ** 2 + ((y - 2) / 78) ** 2 - 1) * 9));
  let v = .5 + .30 * g(0, -48, 44, 20) + .30 * g(0, 4, 7, 30) + .24 * (ax > 8 ? Math.exp(-(((ax - 30) / 14) ** 2 + ((y - 16) / 13) ** 2)) : 0) + .2 * g(0, 62, 16, 9) + .16 * g(-30, -20, 30, 60);
  v -= .85 * Math.exp(-(((ax - 24) / 14) ** 2 + ((y + 13) / 8.5) ** 2)) + .34 * Math.exp(-(((ax - 24) / 17) ** 2 + ((y + 27) / 4) ** 2));
  v += .42 * Math.exp(-(((ax - 20) / 3) ** 2 + ((y + 15) / 2.6) ** 2));
  v -= .5 * Math.exp(-(((ax - 7) / 4) ** 2 + ((y - 25) / 3.4) ** 2)) + .72 * g(0, 42, 19, 4.6) + .2 * g(0, 53, 14, 3) + .22 * Math.exp(-(((ax - 50) / 12) ** 2));
  return Math.max(0, Math.min(1, v)) * head;
}

function real(still) {
  let lines = '';
  for (let y = -88; y <= 92; y += 4.2) {
    let top = '', back = '';
    for (let x = -72; x <= 72; x += 3) { const h = face(x, y) * 1.85 + .12; top += `${x === -72 ? 'M' : 'L'}${x} ${n(y - h)}`; back = `L${x} ${n(y + h)}` + back; }
    lines += top + back + 'Z';
  }
  let cells = '', hot = '';
  for (let y = -90; y <= 92; y += 9) for (let x = -72; x <= 72; x += 9) {
    const v = face(x, y); if (v < .07) continue;
    const s = 1.6 + v * 6.4, sq = `M${n(x - s / 2)} ${n(y - s / 2)}h${n(s)}v${n(s)}h${n(-s)}z`;
    const eyes = Math.abs(Math.abs(x) - 25) < 15 && Math.abs(y + 14) < 12, mouth = Math.abs(x) < 24 && Math.abs(y - 44) < 9;
    if (eyes || mouth) hot += sq; else cells += sq;
  }
  const D = 9, wipe = '62;62;-62;-62;62', keys = '0;.12;.45;.62;1', ease = `calcMode="spline" keySplines="0 0 1 1;.5 0 .3 1;0 0 1 1;.5 0 .3 1"`;
  const move = still ? '' : `<animateTransform attributeName="transform" type="translate" dur="${D}s" repeatCount="indefinite" keyTimes="${keys}" values="${wipe.split(';').map(v => v + ' 0').join(';')}" ${ease}/>`;
  const css = `.hot{animation:hot 1.8s ease-in-out infinite}${kf('hot', [['0,100', 'fill-opacity:.75'], ['50', 'fill-opacity:1']])}`;
  const defs = `<clipPath id="left"><rect x="-220" y="-100" width="220" height="200" transform="translate(0 0)">${move}</rect></clipPath><clipPath id="right"><rect x="0" y="-100" width="220" height="200" transform="translate(0 0)">${move}</rect></clipPath><linearGradient id="sw"><stop stop-color="${SKY}" stop-opacity="0"/><stop offset="1" stop-color="${SKY}" stop-opacity=".3"/></linearGradient>`;
  const body = `<rect x="-100" y="-100" width="200" height="200" fill="#07101b"/><g clip-path="url(#left)"><path d="${lines}" fill="#d8ecfb"/></g><g clip-path="url(#right)"><path d="${cells}" fill="#3f7fae"/><path class="hot" d="${hot}" fill="${CORAL}"/></g>
<g>${move}<rect x="0" y="-100" width="22" height="200" fill="url(#sw)" transform="scale(-1 1)"/><path d="M0 -100V100" stroke="${SKY}" stroke-width="2.4"/></g>`;
  return { css, defs, body };
}

const LENS = { light, trace, patch, schema, air, real };

const lens = (hue, scene) => ({
  defs: `<radialGradient id="rs"><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient><clipPath id="in"><circle r="98"/></clipPath>${scene.defs}`,
  body: `<image class="ring" href="${baked(`ring-${hue}`)}" x="-140" y="-140" width="280" height="280"/><circle r="100" fill="#04070c"/>
<g clip-path="url(#in)">${scene.body}<circle r="98.5" fill="url(#rs)"/></g><path transform="translate(-52 -62) rotate(-10) skewX(-6)" fill="#fff" fill-opacity=".13" d="M-13 -13h11.6v11.6h-11.6zM1.4 -13h11.6v11.6h-11.6zM-13 1.4h11.6v11.6h-11.6zM1.4 1.4h11.6v11.6h-11.6z"/>`,
});

// The first project, retired. Its eye is shut, and old notices still drift past.
function asleep() {
  const curve = t => { // the closed lid, sampled, so the lashes sit on it
    const p = [[-170, -8], [-104, 100], [60, 113.1], [166, 17]], u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map(i => p.reduce((s, q, j) => s + q[i] * k[j], 0));
  };
  let lashes = '';
  for (let i = 0; i < 19; i++) { const t = .1 + i / 18 * .8, [x, y] = curve(t), lean = (t - .5) * 34, len = 19 + 9 * Math.sin(t * Math.PI); lashes += `M${n(x)} ${n(y)}q${n(lean * .25)} ${n(len * .7)} ${n(lean)} ${n(len)}`; }
  const note = (x, y, d) => `<g class="note" style="animation-delay:-${d}s"><g transform="translate(${x} ${y}) rotate(${d * 3 - 14})"><rect x="-13" y="-16" width="26" height="32" rx="3" fill="none" style="stroke:var(--gold)" stroke-width="1.8"/><path d="M-7 -7H7M-7 0H7M-7 7H2" style="stroke:var(--gold)" stroke-width="1.8" stroke-linecap="round"/></g></g>`;
  return {
    css: `.breathe{animation:breathe 5s ease-in-out infinite}.note{opacity:0;animation:note 12s linear infinite}${kf('breathe', [['0,100', 'transform:none'], ['45', 'transform:translateY(3.5px)']])}${kf('note', [['0', 'opacity:0;transform:translateY(20px)'], ['25,45', 'opacity:.55'], ['75,100', 'opacity:0;transform:translateY(-46px)']])}`,
    defs: `<linearGradient id="l" gradientUnits="userSpaceOnUse" x1="-170" x2="170"><stop style="stop-color:var(--gold)" stop-opacity=".25"/><stop offset=".3" style="stop-color:var(--gold)"/><stop offset=".7" style="stop-color:var(--gold)"/><stop offset="1" style="stop-color:var(--gold)" stop-opacity=".25"/></linearGradient>`,
    body: `<g transform="scale(.84)">${note(-92, -52, 1)}${note(8, -84, 5)}${note(96, -46, 9)}<g class="breathe"><path d="${lid(1, 0)}" fill="url(#l)"/><path d="M${O(1)}C-104 100 60 113.1 166 17" fill="none" stroke="url(#l)" stroke-width="3" stroke-linecap="round"/><path d="${lashes}" fill="none" stroke="url(#l)" stroke-width="2.6" stroke-linecap="round"/><path d="${crease(1, 0)}" fill="none" stroke="url(#l)" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/></g></g>`,
  };
}

// The blue eye up close. Each hello lands in it as a gold fleck.
function hello(art, iris) {
  const css = `.fly{animation:fly 6s cubic-bezier(.3,0,.3,1) infinite}.land{transform-origin:-52px 34px;animation:land 6s infinite}
${kf('fly', [['0,8', 'transform:translate(-330px,-42px) scale(.6);opacity:0'], ['16', 'opacity:1'], ['46', 'transform:none;opacity:1'], ['60,100', 'transform:none;opacity:0']])}${kf('land', [['0,45', 'opacity:0;transform:scale(.2)'], ['48', 'opacity:.9'], ['64,100', 'opacity:0;transform:scale(1)']])}`;
  return { css, defs: irisDefs('B', iris), body: `<g transform="scale(1.3)">${art}</g><g transform="translate(-52 -62) rotate(-10) skewX(-6)" fill="#fff4d6" fill-opacity=".92"><path d="M-17 -17h15v15h-15zM2 -17h15v15h-15zM-17 2h15v15h-15zM2 2h15v15h-15z"/></g>
<circle class="land" cx="-52" cy="34" r="26" fill="none" stroke="#ffc343" stroke-width="3"/><path class="fly" d="M-52 26q2 6 8 8q-6 2 -8 8q-2 -6 -8 -8q6 -2 8 -8z" fill="#ffc343" stroke="#ffe6a8" stroke-width="1"/>` };
}

// "Name says something." set as one sentence, with the name in colour.
function sentence(name, rest, x, y, size, width, hue) {
  const run = [...name.split(' ').map(w => [w, 600, hue]), ...rest.split(' ').map(w => [w, 500, 'ink'])], gap = measure(' ', size, 500);
  const set = width => {
    const lines = [[]]; let used = 0;
    for (const [w, wt, c] of run) {
      const len = measure(w, size, wt);
      if (used && used + gap + len > width) { lines.push([]); used = 0; }
      lines.at(-1).push([w, wt, c, used ? used + gap : 0]); used += (used ? gap : 0) + len;
    }
    return lines;
  };
  // Narrow it until just before another line is needed, so no word is left on its own.
  const count = set(width).length;
  while (width > 120 && set(width - 6).length === count) width -= 6;
  const lines = set(width);
  const lead = size * 1.2;
  return { height: lines.length * lead, body: lines.map((l, i) => l.map(([w, wt, c, dx]) => `<path class="${c}" d="${outline(w, x + dx, y + i * lead, size, wt)}"/>`).join('')).join('') };
}

export function panel(p, { small, still, art, first, final }) {
  const gold = p.hue === 'gold', scene = p.scene === 'asleep' ? asleep() : p.scene === 'hello' ? hello(art, p.iris) : lens(p.hue, LENS[p.scene](still));
  const inner = LENS[p.scene] ? LENS[p.scene](still).css : scene.css;
  const W = small ? 380 : 880, k = small ? .8 : 1, cx = small ? (gold ? 126 : 254) : gold ? 172 : 708;
  const size = small ? 28 : 33, fine = small ? 16.5 : 17.5, tw = small ? 348 : 492, tx = small ? 16 : gold ? 356 : 30;
  const fineLines = wrap(p.detail, fine, 400, tw - (small ? 0 : 10)), probe = sentence(p.name, p.says, 0, 0, size, tw, p.hue).height;
  const block = probe + 4 + fineLines.length * fine * 1.45;
  const H = small ? Math.ceil(258 + block + 26) : 310, cy = small ? 126 : 155;
  const top = small ? 258 + size * .72 : (H - block) / 2 + size * .82;
  const s = sentence(p.name, p.says, tx, top, size, tw, p.hue);
  const text = s.body + fineLines.map((l, i) => words(l, tx, top + s.height - size * .32 + 8 + i * fine * 1.45, fine, 400, 'dim')).join('');
  // The path the eyes take from one project to the next.
  const R = 146 * k, mid = W / 2, other = W - cx;
  const seg = (x1, y1, x2, y2, cutStart, cutEnd) => { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; return `M${n(x1 + ux * cutStart)} ${n(y1 + uy * cutStart)}L${n(x2 - ux * cutEnd)} ${n(y2 - uy * cutEnd)}`; };
  let path = '';
  if (!small) {
    if (!first) path += `<path class="path" d="${seg(mid, 0, cx, cy, 0, R)}"/>`;
    if (!final) path += `<path class="path" d="${seg(cx, cy, mid, H, R, 0)}"/>`;
  }
  const css = `${inner}.path{fill:none;stroke:var(--path);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:.1 8.9;animation:path 1.1s linear infinite}${kf('path', [['100', 'stroke-dashoffset:-9']])}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  return svg(W, H, `${p.name} ${p.says}`, css, `<defs>${scene.defs}</defs>${path}<g transform="translate(${cx} ${cy}) scale(${k})">${scene.body}</g>${text}`);
}
