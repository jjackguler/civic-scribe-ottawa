import { STATIONS } from './stations.js';
import { t, p, add, setLang, lang, LANGS } from './text.js';
import * as B from './brain.js';
import * as S from './seeds.js';
import { walker, inside } from './lab.js';
import { kit } from './kit.js';
import * as G2 from './g/river.js';
import * as G3 from './g/samples.js';
import * as G4 from './g/network.js';
import * as G6 from './g/words.js';
import * as G7 from './g/tree.js';
import * as G8 from './g/vault.js';
import * as G9 from './g/scale.js';
import * as G10 from './g/records.js';
const MORE = { river: G2, samples: G3, network: G4, words: G6, tree: G7, vault: G8, scale: G9, records: G10 };
for (const m of Object.values(MORE)) add(m.TEXT);
const $ = s => document.querySelector(s), body = document.body, Q = new URLSearchParams(location.search);
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const calmQ = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => calmQ.matches;
setLang(Q.get('lang') || store.get('aib-lab-lang') || (LANGS.includes(navigator.language.slice(0, 2)) ? navigator.language.slice(0, 2) : 'en'));
let W = null, rig = null, gale = null, light = false, current = null, wake = () => {}, soundOn = false;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const btn = (txt, fn, cls = 'btn') => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
/* ---- sound: a few glass clinks made on the spot, off until asked for ---- */
let ac = null; function clink(f = 1900, g = .05, d = .25) { if (!soundOn) return; ac ||= new AudioContext(); const n = ac.currentTime; for (const [m, a] of [[1, 1], [2.76, .45], [5.4, .2]]) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f * m * (1 + Math.random() * .02); v.gain.setValueAtTime(g * a, n); v.gain.exponentialRampToValueAtTime(.0001, n + d / m ** .4); o.connect(v).connect(ac.destination); o.start(n); o.stop(n + d); } }
/* ---- words that stay on the page ---- */
function words() {
  document.documentElement.lang = lang(); $('#brandlab').textContent = t('title'); $('.brand').href = `${location.host.includes('aibroadsheet') || location.host.includes('lovable') ? '' : 'https://aibroadsheet.com'}${lang() === 'fr' ? '/fr' : ''}/labs/laboratory`; $('#h1').textContent = t('head'); $('#dek').textContent = t('dek'); $('#play').textContent = t('straight'); $('#enter').textContent = light ? t('benches') : t('enter'); $('#loadt').textContent = t('loading');
  $('#snd').textContent = `${t('sound')}: ${soundOn ? t('on') : t('off')}`; $('#snd').setAttribute('aria-pressed', soundOn); $('#lite').textContent = light ? t('full') : t('light'); $('#hint').textContent = light ? t('benches') : matchMedia('(pointer:coarse)').matches ? t('howT') : t('how');
  document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang()));
  $('#list').replaceChildren(...STATIONS.map(s => { const li = el('li'), b = btn('', () => open(s), been.has(s.id) ? 'open' : ''); b.append(el('b', '', s.n), el('span', '', p(s.name))); li.append(b); return li; }));
  $('#tags').replaceChildren(...STATIONS.map(s => { const b = btn('', () => open(s), 'tag' + (been.has(s.id) ? ' open' : '')); b.tabIndex = -1; b.append(el('b', '', s.n), el('span', '', p(s.name))); s.el = b; return b; }));
  if (current) panel(current); wake();
}
/* ---- going to a bench ---- */
function fit() { if (!W) return; const P = $('#panel'), low = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches; if (P.hidden) W.inset(0, 0); else W.inset(low ? 0 : P.offsetWidth, low ? P.offsetHeight : 0); }
async function open(s) { if (current) games[current.id]?.stop?.(); been.add(s.id); store.set('aib-lab3d-been', [...been].filter(Boolean).join()); $('#list').children[STATIONS.indexOf(s)]?.firstChild.classList.add('open'); s.el?.classList.add('open'); body.classList.remove('intro'); body.classList.add('bench'); current = s; const P = $('#panel'); P.hidden = false; panel(s); P.scrollTop = 0; fit(); wake(); if (W && !light) await W.goto(s); P.focus({ preventScroll: true }); wake(); }
function close() { const s = current; games[s?.id]?.stop?.(); current = null; $('#panel').hidden = true; body.classList.remove('bench', 'intro'); fit(); if (W && !light) W.leave(); wake(); const i = STATIONS.indexOf(s); if (light && i >= 0) $('#list').children[i].firstChild.focus(); else $('#c').focus({ preventScroll: true }); }
function panel(s) {
  const P = $('#panel'); P.setAttribute('aria-label', p(s.name)); const kids = [btn(t('back'), close, 'back'), el('h2', '', `${s.n}. ${p(s.name)}`), el('p', 'idea', p(s.idea))];
  const play = games[s.id]; if (play) kids.push(...play.view()); else {
    kids.push(el('span', 'state', t('soon')), Object.assign(el('p', '', p(s.what)), { style: 'margin-top:16px;font-size:19px' }), el('p', 'fine', `${t('ages')} ${s.ages}`));
  }
  const src = el('p', 'fine'); src.append((play ? t(play.src) : t('after')) + ' '); const a = el('a', '', s.id === 'beads' ? 'mscroggs.co.uk' : s.src.name); a.href = s.src.url; a.target = '_blank'; a.rel = 'noopener'; src.append(a, play && ['beads', 'wind'].includes(s.id) ? '. ' : ` (${s.src.by}). `, t('ours'));
  const nx = STATIONS[s.n % STATIONS.length]; kids.push(src, btn(`${t('next')}: ${p(nx.name)}`, () => open(nx), 'btn')); P.replaceChildren(...kids); play?.paint();
}
/* ---- bench 1: the bead machine ---- */
const game = (() => {
  let m = B.newMachine(), n = 10, phase = 'intro', used = [], flip = false, good = true, say = null, tone = '', run = 0; const cared = B.partner, careful = k => k % 3 || (k > 1 && Math.random() < .5 ? 2 : 1);
  try { const o = JSON.parse(store.get('aib-lab3d-beads') || 'null'); if (o && B.BOXES.every(k => Array.isArray(o.box?.[k])) && Array.isArray(o.log)) m = o; } catch { /* start fresh */ }
  const save = () => { m.log = m.log.slice(-400); store.set('aib-lab3d-beads', JSON.stringify(m)); };
  const wait = ms => new Promise(r => setTimeout(r, calm() ? Math.min(ms, 350) : ms)), msg = (s, c = '') => { say = s; tone = c; const e = $('#say'); if (e) { e.textContent = s(); e.className = c; } };
  const R = async (f, ...a) => { if (rig && !light) { const j = rig[f](...a); wake(); await j; } };
  const chart = () => { if (rig) { rig.chart(m.log, t('chart')); wake(); } };
  async function begin() { const id = ++run; phase = 'busy'; used = []; paint(); msg(() => t('b_think', { n: 10 })); await R('offer', 0); if (rig && rig.left < 10) await R('refill'); n = 10; paint(); if (id === run) machine(id); }
  async function machine(id) {
    phase = 'it'; const at = n; paint(at); msg(() => t(at === 1 ? 'b_think1' : 'b_think', { n: at })); await R('light', at); await wait(700); if (id !== run) return;
    const k = B.draw(m, at); used.push([at, k]); clink(2300); await R('pull', at, k); clink(1500); if (id !== run) return; msg(() => t('b_drew' + k)); await wait(500); await R('take', k, 'it'); clink(900, .06); n -= k; paint(at); await wait(450); await R('light', 0); if (id !== run) return;
    if (!n) return end(true, id); phase = 'me'; paint(); msg(() => t(n === 1 ? 'b_you1' : 'b_you', { n })); await R('offer', Math.min(2, n));
  }
  async function mine(k) { if (phase !== 'me' || k > n) return; const id = run; phase = 'busy'; paint(); await R('offer', 0); clink(1100, .06); await R('take', k, 'me'); n -= k; paint(); if (id !== run) return; if (!n) return end(false, id); await wait(250); machine(id); }
  async function end(itWon, id) { phase = 'busy'; const ch = B.learn(m, used, itWon, flip); save(); const key = itWon ? (flip ? 'b_loseF' : 'b_lose') : (flip ? 'b_winF' : 'b_win'); msg(() => t(key), itWon ? '' : 'win'); chart(); paint(); await R('pay', m, ch, itWon !== flip); if (id !== run) return; phase = 'over'; paint(); }
  async function practise(k) {
    const id = ++run; phase = 'busy'; used = []; paint(); await R('offer', 0); await R('light', 0); let w = 0; const step = k > 10 ? 5 : 1; if (rig) rig.speed = 3;
    for (let i = 0; i < k; i += step) { for (let q = 0; q < step; q++) if (B.playAlone(m, flip, Math.random, good ? careful : cared).won) w++; chart(); paint(); clink(1700 + Math.random() * 900, .025); await R('sync', m, .3); await wait(rig && !light ? 60 : 110); }
    if (rig) rig.speed = 1; save(); if (id !== run) return; const g = good; phase = 'over'; msg(() => t('pr_done', { k, w }) + (!g && w / k > .6 ? ' ' + t('pr_badnote') : '')); await R('refill'); n = 10; paint();
  }
  async function reset() { ++run; m = B.newMachine(); save(); phase = 'over'; used = []; msg(() => t('reset_d')); chart(); paint(); await R('sync', m, .4); await R('refill'); n = 10; paint(); }
  function view() {
    const ctl = Object.assign(el('div'), { id: 'ctl' }), k = el('ul', 'key'); for (const [c, s] of [['', 'b_o'], ['b', 'b_b']]) { const li = el('li'); li.append(el('i', 'dot ' + c), t(s)); k.append(li); }
    const s = Object.assign(el('p', tone), { id: 'say' }); s.setAttribute('role', 'status'); s.textContent = say ? say() : t('b_intro'); const rail = Object.assign(el('div', 'rail'), { id: 'rail' }); rail.append(...Array.from({ length: 10 }, () => el('i')));
    const score = Object.assign(el('div', 'score'), { id: 'score' });
    const seg = (lab, opts, get, set) => { const d = el('div', 'seg'); if (lab) d.append(el('span', '', lab)); for (const [v, tx] of opts) { const b = btn(tx, () => { set(v); [...d.querySelectorAll('button')].forEach((q, i) => q.setAttribute('aria-pressed', opts[i][0] === v)); }, ''); b.setAttribute('aria-pressed', get() === v); d.append(b); } return d; };
    const group = h => { const d = el('div', 'grp'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', h); d.append(el('h3', '', h)); return d; };
    const f1 = group(t('pr_h')); f1.append( seg(t('pr_with'), [[true, t('pr_good')], [false, t('pr_bad')]], () => good, v => { good = v; })); const pr = el('div', 'two'); pr.append(btn(t('pr_10'), () => practise(10), 'btn pr'), btn(t('pr_50'), () => practise(50), 'btn pr')); f1.append(pr);
    const f2 = group(t('ex_h')); f2.append( seg('', [[false, t('ex_w')], [true, t('ex_l')]], () => flip, v => { flip = v; }), btn(t('reset'), reset, 'btn pr'));
    const det = (h, ...c) => { const d = el('details'); d.append(el('summary', '', h), ...c); return d; }; const nums = Object.assign(el('div', 'nums'), { id: 'nums' }), ul = el('ul'); ul.append(...t('te_b').map(x => el('li', '', x)));
    const dn = det(t('see'), nums, el('p', 'fine', t('see_n'))); if (light) dn.open = true;
    return [s, rail, ctl, el('p', '', t('b_how')), k, score, dn, f1, f2, det(t('idea_h'), el('p', '', t('idea_b'))), det(t('te_h'), ul), det(t('fa_h'), el('p', '', t('fa_b')))];
  }
  function paint(on) {
    const c = $('#ctl'); if (!c) return; const had = c.contains(document.activeElement); c.replaceChildren();
    if (phase === 'intro' || phase === 'over') { const b = btn(phase === 'intro' ? t('start') : t('again'), begin, 'big sun'); b.style.cssText = 'width:100%;margin-bottom:18px'; c.append(b); }
    else { const d = el('div', 'two'); for (const k of [1, 2]) { const b = btn(t('take' + k), () => mine(k), 'btn' + (phase === 'me' ? ' sun' : '')); b.disabled = phase !== 'me' || k > n; d.append(b); } c.append(d); }
    if (had) c.querySelector('button:not([disabled])')?.focus({ preventScroll: true }); document.querySelectorAll('.pr').forEach(b => { b.disabled = phase === 'busy' || phase === 'it'; });
    [...$('#rail').children].forEach((x, i) => x.classList.toggle('gone', i >= n)); $('#rail').setAttribute('aria-label', t('left_a', { n }));
    const l = m.log.slice(-10), S = $('#score'); S.hidden = !m.played; const cell = (a, b) => { const d = el('div'); d.append(el('b', '', a), b); return d; }; S.replaceChildren(cell(m.played, t('score')), cell(`${l.reduce((a, b) => a + b, 0)}/${l.length || 0}`, `${t('wins')}, ${t('last', { k: 10 })}`));
    $('#nums').replaceChildren(...B.BOXES.map(k => { const [a, b] = m.box[k], d = el('div', k === on ? 'on' : ''), i = el('i'), s = el('s'), e = el('em'); s.style.width = a / (a + b) * 100 + '%'; i.append(s); e.append(el('span', '', '1: ' + a), el('span', '', '2: ' + b)); d.append(el('b', '', k), i, e); return d; }));
  }
  return { src: 'src_b', view, paint, mine, get phase() { return phase; }, attach: async () => { await rig.sync(m, 0); chart(); }, rechart: chart, skip: () => { if (rig) rig.speed = 3; } };
})();
/* ---- bench 5: the wind tunnel ---- */
const wind = (() => {
  let pop = S.first(), gen = 1, phase = 'ready', slip = .07, hist = [], says = null, run = 0; const pc = v => Math.round(v * 100);
  const msg = f => { says = f; const e = $('#say'); if (e && current?.id === 'wind') e.textContent = f(); };
  const shape = (g, on) => { const L = 26 + 34 * g.w, B = 12 + 22 * g.b, n = 4 + 5 * g.m, a = (g.t - .5) * 50; return `<svg viewBox="0 0 84 56" aria-hidden="true"><g transform="translate(15 34) rotate(${(-a * .5 - 8).toFixed(1)})"><path d="M0 -2 C${L * .3} ${-B * .55} ${L * .8} ${-B * .5} ${L} ${-B * .12} C${L * 1.02} ${B * .3} ${L * .55} ${B * .55} 0 4Z" fill="${on ? '#ffd23e' : '#ead9b0'}" stroke="#14171a" stroke-width="1.6"/><path d="M2 0 L${L * .9} ${-B * .12} M4 1 L${L * .7} ${B * .16}" stroke="#14171a" stroke-width=".8" fill="none"/><circle r="${n}" fill="#6e4320" stroke="#14171a" stroke-width="1.6"/></g></svg>`; };
  async function fly(fast) { const id = run; phase = 'fly'; paint(); msg(() => t('w_fly', { g: gen })); if (gale && !light) { const j = gale.fly(pop, fast); wake(); await j; gale.mark(S.choose(pop)); wake(); } else await new Promise(r => setTimeout(r, calm() ? 50 : 500)); if (id !== run) return false; hist.push(S.mean(pop)); const m = pc(S.mean(pop)), b = pc(S.top(pop)), g = gen; msg(() => t('w_land', { g, m, b }) + (b >= 99 ? ' ' + t('w_best') : '')); clink(1500, .05); phase = 'land'; paint(); return true; }
  const next = () => { pop = S.breed(pop, S.choose(pop), slip); gen++; };
  async function go(k = 1) { if (phase === 'fly') return; if (phase === 'ready') { if (!await fly()) return; if (k === 1) return; } for (let i = 0; i < k; i++) { next(); if (!await fly(k > 1)) return; } }
  function fresh() { run++; pop = S.first(); gen = 1; hist = []; phase = 'ready'; gale?.load(pop); wake(); msg(() => t('w_intro')); paint(); }
  function view() {
    const s = Object.assign(el('p'), { id: 'say' }); s.setAttribute('role', 'status'); s.textContent = says ? says() : t('w_intro'); const seg = el('div', 'seg'); seg.append(el('span', '', t('w_slip'))); for (const [v, k] of [[0, 'w_s0'], [.07, 'w_s1'], [.3, 'w_s2']]) { const b = btn(t(k), () => { slip = v; [...seg.querySelectorAll('button')].forEach(q => q.setAttribute('aria-pressed', q === b)); }, ''); b.setAttribute('aria-pressed', slip === v); seg.append(b); }
    const g2 = el('div', 'grp'); g2.setAttribute('role', 'group'); g2.setAttribute('aria-label', t('w_h')); g2.append(el('h3', '', t('w_h')), el('p', '', t('w_try')), seg, btn(t('w_new'), fresh)); const det = (h, ...c) => { const d = el('details'); d.append(el('summary', '', h), ...c); return d; }, ul = el('ul'); ul.append(...t('w_te').map(x => el('li', '', x)));
    return [s, Object.assign(el('div'), { id: 'ctl' }), Object.assign(el('div'), { id: 'graph' }), el('h3', '', t('w_pop')), Object.assign(el('ol', 'pods'), { id: 'pods' }), g2, det(t('idea_h'), el('p', '', t('w_idea'))), det(t('te_h'), ul), det(t('fa_h'), el('p', '', t('w_fa')))];
  }
  function paint() {
    if (current?.id !== 'wind' || !$('#pods')) return; const c = $('#ctl'), had = c.contains(document.activeElement), d = el('div', phase === 'ready' ? '' : 'two'); const a = btn(t(phase === 'ready' ? 'w_go' : 'w_next'), () => go(1), 'btn sun'); d.append(a); if (phase === 'ready') a.style.cssText = 'width:100%;min-height:58px;font-size:18px;margin-bottom:18px'; else d.append(btn(t('w_ten'), () => go(5), 'btn')); if (phase === 'fly') d.querySelectorAll('button').forEach(b => { b.disabled = true; }); c.replaceChildren(d); if (had) a.focus({ preventScroll: true });
    const best = S.choose(pop), known = phase === 'land', ord = pop.map((x, i) => i); if (known) ord.sort((x, y) => pop[y].dist - pop[x].dist);
    $('#pods').replaceChildren(...ord.map(i => { const li = el('li', known && best.includes(i) ? 'on' : ''); li.innerHTML = shape(pop[i], known && best.includes(i)); li.append(el('span', '', known ? pc(pop[i].dist) + '%' : '')); return li; }));
    const G = $('#graph'); if (!hist.length) { G.replaceChildren(); return; } const w = 360, h = 120, n = Math.max(12, hist.length), X = i => 34 + (w - 44) * i / (n - 1), Y = v => h - 18 - (h - 32) * v; const pts = hist.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    G.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img"><title></title>${[0, .5, 1].map(v => `<line x1="34" x2="${w - 10}" y1="${Y(v)}" y2="${Y(v)}" stroke="#dfe1e4"/><text x="0" y="${Y(v) + 5}" font-size="13" fill="#565d66">${v * 100}%</text>`).join('')}<polyline points="${pts}" fill="none" stroke="#14171a" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(hist.length - 1)}" cy="${Y(hist[hist.length - 1])}" r="6" fill="#ffd23e" stroke="#14171a" stroke-width="2.5"/></svg>`; G.querySelector('title').textContent = `${t('w_graph')}: ${hist.map(pc).join(', ')}%`; G.prepend(el('h3', '', t('w_graph')));
  }
  return { src: 'w_src', view, paint, attach: () => gale.load(pop), get gen() { return gen; }, go };
})();
const been = new Set((store.get('aib-lab3d-been') || '').split(',')); window.lab = { open: s => open(s), STATIONS };
const U = kit({ $, el, btn, t, p, lang, clink, calm, store, wake: () => wake(), live: id => current?.id === id, on3d: () => !!W && !light, sound: () => (soundOn ? (ac ||= new AudioContext()) : null) });
const games = { beads: game, wind }; for (const [id, m] of Object.entries(MORE)) games[id] = m.make(U); window.lab.games = games;
const rigs = {};
/* ---- the 3D room ---- */
async function bytes(u, on) { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); if (!r.body) { const b = await r.arrayBuffer(); on(b.byteLength); return b; } const rd = r.body.getReader(), P = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; P.push(value); n += value.length; on(value.length); } const o = new Uint8Array(n); let i = 0; for (const c of P) { o.set(c, i); i += c.length; } return o.buffer; }
/* the shapes travel squeezed, as text, so that every host will serve them */
async function unpack(b) { const s = atob(JSON.parse(new TextDecoder().decode(b)).gz), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
async function build() {
  const SIZE = window.LAB_BYTES || 4687011; let got = 0; const on = k => { got += k; $('#bar').style.width = Math.min(97, got / SIZE * 100) + '%'; };
  const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: false }); if (!probe) throw new Error('no webgl2'); probe.getExtension('WEBGL_lose_context')?.loseContext();
  const weak = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency || 4) <= 4 || matchMedia('(max-width:760px)').matches;
  const names = ['oak', 'oak_n', 'floor', 'floor_n', 'plaster', 'stone', 'tile', 'tile_n'].filter(k => !(weak && k.endsWith('_n') && k !== 'tile_n'));
  const ids = Object.keys(MORE), [THREE, R, BR, WR, KT, mods, meta, bin, env, ...im] = await Promise.all([import('./three.module.min.js'), import('./room.js'), import('./bead.js'), import('./wind.js'), import('./kit3d.js'), Promise.all(ids.map(k => import(`./g/${k}3d.js`))), bytes('room.json', on).then(b => JSON.parse(new TextDecoder().decode(b))), bytes('geometry.json', on).then(unpack), bytes('env.webp', on), bytes('lmA.webp', on), bytes('lmF.webp', on), ...names.map(k => bytes(`tex/${k}.jpg`, on)), document.fonts.load('800 40px "Schibsted Grotesk"').catch(() => {})]);
  const bmp = (b, ty) => createImageBitmap(new Blob([b], { type: ty }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); const tex = {}; const mk = (b, mip) => { const x = new THREE.Texture(b); x.flipY = false; x.generateMipmaps = mip; x.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; x.needsUpdate = true; return x; };
  tex.lmA = mk(await bmp(im[0], 'image/webp'), false); tex.lmF = mk(await bmp(im[1], 'image/webp'), false); await Promise.all(names.map(async (k, i) => { tex[k] = mk(await bmp(im[i + 2], 'image/jpeg'), true); }));
  const C = $('#c'), r = new THREE.WebGLRenderer({ canvas: C, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = EXPOSURE; let pr = Math.min(devicePixelRatio || 1, weak ? 1.25 : 1.75);
  const room = R.buildRoom(THREE, meta, bin, tex, { aniso: Math.min(8, r.capabilities.getMaxAnisotropy()), light: weak });
  { const b = await bmp(env, 'image/webp'), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); const e = R.envTexture(THREE, { data: g.getImageData(0, 0, b.width, b.height).data, w: b.width, h: b.height }), pm = new THREE.PMREMGenerator(r); room.scene.environment = pm.fromEquirectangular(e).texture; e.dispose(); pm.dispose(); }
  const c2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }; rig = BR.beadRig(THREE, room, meta, c2); rig.still = calm(); calmQ.addEventListener?.('change', () => { for (const x of [rig, gale, ...Object.values(rigs)]) x.still = calm(); }); await game.attach(); gale = WR.windRig(THREE, room, meta); gale.still = calm(); wind.attach();
  const K = KT.kit3d(THREE, room, c2); for (const [i, k] of ids.entries()) { const x = rigs[k] = await mods[i].rig(THREE, room, meta, K); x.still = calm(); games[k].attach(x); }
  const cam = new THREE.PerspectiveCamera(50, 1, .05, 60), size = () => ({ w: C.clientWidth || innerWidth, h: C.clientHeight || innerHeight }); K.cam = cam; W = walker(cam, size, calm); Object.assign(window.lab, { W, rig, rigs, games, gale, wind, room, r, cam, game });
  const resize = () => { const { w, h } = size(); r.setPixelRatio(pr); r.setSize(w, h, false); fit(); W.refit(); wake(); }; addEventListener('resize', resize);
  /* controls */
  let drag = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const aim = e => { const b = C.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(ndc, cam); };
  const marble = () => { if (game.phase !== 'me' || current?.id !== 'beads') return 0; const h = ray.intersectObjects(rig.marbles.slice(Math.max(0, rig.left - 2), rig.left))[0]; return h ? rig.left - h.object.userData.i : 0; };
  const touch = () => { const id = current?.id, x = rigs[id], g = games[id]; return x?.pick && (!g.hot || g.hot()) ? x.pick(ray) : null; };
  C.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, far: false }; C.setPointerCapture(e.pointerId); });
  C.addEventListener('pointermove', e => { const { w, h } = size(); if (drag) { const k = W.fov / 52 * .0042; W.look((e.clientX - drag.x) * k, (e.clientY - drag.y) * k); drag.x = e.clientX; drag.y = e.clientY; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) { drag.far = true; C.classList.add('drag'); } } if (!calm()) W.swayT = [e.clientX / w * 2 - 1, 1 - e.clientY / h * 2]; if (!drag && W.mode === 'bench') { aim(e); C.classList.toggle('hit', !!marble() || touch() !== null); } wake(); });
  const up = e => { C.classList.remove('drag'); if (drag && !drag.far && e.type === 'pointerup') { aim(e); if (W.mode === 'bench') { const k = marble(), q = touch(); if (k) game.mine(k); else if (q !== null) games[current.id].tap?.(q); } else if (W.mode === 'walk' && !body.classList.contains('intro')) { const q = new THREE.Vector3(), hitS = nearBench(ray); if (hitS) open(hitS); else if (ray.ray.intersectPlane(floor, q) && Math.abs(q.x) < 8 && Math.abs(q.z) < 4.6) W.walkTo(q.x, -q.z); } } drag = null; wake(); };
  C.addEventListener('pointerup', up); C.addEventListener('pointercancel', up);
  const BX = STATIONS.map(s => { const [x, y, z] = s.view.t, w = s.view.w * .42, h = s.view.h * .45; return new THREE.Box3(new THREE.Vector3(x - w, z - h, -y - .35), new THREE.Vector3(x + w, z + h, -y + .35)); });
  function nearBench(rc) { let b = null, bd = 1e9; const q = new THREE.Vector3(); BX.forEach((x, i) => { if (rc.ray.intersectBox(x, q)) { const d = q.distanceTo(cam.position); if (d < bd) { bd = d; b = STATIONS[i]; } } }); return b; }
  const KEY = { ArrowUp: 'f', w: 'f', W: 'f', ArrowDown: 'b', s: 'b', S: 'b', ArrowLeft: 'tl', ArrowRight: 'tr', a: 'l', A: 'l', d: 'r', D: 'r', q: 'tl', e: 'tr' };
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' && current) { close(); return; } if (current?.id === 'beads' && (e.key === '1' || e.key === '2')) { game.mine(+e.key); return; } if (!current && !body.classList.contains('intro') && KEY[e.key] && (document.activeElement === C || document.activeElement === body)) { W.keys[KEY[e.key]] = 1; e.preventDefault(); wake(); } });
  addEventListener('keyup', e => { if (KEY[e.key]) W.keys[KEY[e.key]] = 0; }); addEventListener('blur', () => { W.keys = {}; });
  /* the loop draws only while something moves; the dust alone gets a slower beat */
  let last = 0, busyTill = 0, slow = 0, count = 0, raf = 0, idle = 0; wake = () => { busyTill = performance.now() + 400; if (!raf && !light) raf = requestAnimationFrame(loop); };
  const v = new THREE.Vector3(); function tags() { const { w, h } = size(); if (current || body.classList.contains('intro')) return; for (const s of STATIONS) { v.set(s.tag[0], s.tag[2], -s.tag[1]); const d = v.distanceTo(cam.position); v.project(cam); const on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; s.el.style.visibility = on ? '' : 'hidden'; if (on) { s.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-20px,-50%) scale(${Math.max(.78, Math.min(1, 5 / d + .3)).toFixed(3)})`; s.el.style.zIndex = 100 - (d * 5 | 0); s.el.classList.toggle('near', d < 5.2); } } }
  function loop(now) {
    raf = 0; if (light || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || .016), raw = now - last; last = now; const a = rig.update(dt), g = gale.update(dt), b = W.update(dt); let h = false; for (const k of ids) if (rigs[k].update(dt, current?.id === k)) h = true; if (a || b || g || h) busyTill = now + 300; const active = now < busyTill;
    if (!calm()) { room.dust.position.y = Math.sin(now / 9000) * .12; room.dust.position.x = Math.sin(now / 14000) * .3; }
    r.render(room.scene, cam); tags();
    if (active && raw < 200) { count++; slow += raw; if (count === 40) { const avg = slow / 40; count = 0; slow = 0; if (avg > 40 && pr > .75) { pr = Math.max(.75, pr * .8); r.setPixelRatio(pr); if (pr < 1) room.rays.visible = false; } } }
    if (active) raf = requestAnimationFrame(loop); else if (!calm()) idle = setTimeout(() => { if (!raf) raf = requestAnimationFrame(loop); }, 66);
  }
  document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); }); C.addEventListener('webglcontextlost', e => { e.preventDefault(); setLight(true); });
  resize(); W.update(0); $('#bar').style.width = '100%'; last = performance.now(); r.render(room.scene, cam); body.classList.add('ready'); C.classList.add('on'); doors(true); if (current) W.goto(current); wake(); land();
}
const EXPOSURE = 1.25;
function setLight(v) { light = v; body.classList.toggle('light', v); store.set('aib-lab-light', v ? '1' : ''); words(); if (v) pump(); if (!v) { if (!W) start(); else { fit(); if (current) W.goto(current); else W.refit(); last0(); } } }
/* without the 3D view nothing draws, but a game that was mid-move still has to finish it */
const pump = () => { if (!light || !W) return; for (const x of [rig, gale, ...Object.values(rigs)]) x.update(.2, false); setTimeout(pump, 120); };
const last0 = () => { game.attach(); wind.attach(); for (const k in rigs) games[k].attach(rigs[k]); wake(); };
let started = false; function start() { if (started) return; started = true; body.classList.remove('ready'); doors(false); build().catch(e => { console.warn('3D is not available here:', e); started = false; light = true; body.classList.add('light', 'ready'); doors(true); words(); land(); }); }
/* our own pages link straight to a bench (?bench=wind) or into the room (?enter=1): go there once the lab is ready */
let way = Q.get('bench') || (Q.get('enter') && 'room');
function land() { if (!way || !body.classList.contains('intro')) return; const s = STATIONS.find(x => x.id === way); way = ''; if (s) open(s); else $('#enter').click(); }
function doors(v) { $('#play').disabled = $('#enter').disabled = !v; }
$('#play').onclick = () => open(STATIONS[0]); $('#enter').onclick = () => { body.classList.remove('intro'); fit(); $('#c').focus({ preventScroll: true }); wake(); };
$('#lite').onclick = () => setLight(!light); $('#snd').onclick = () => { soundOn = !soundOn; if (!soundOn && current) games[current.id]?.stop?.(); words(); clink(1800, .08); };
document.querySelectorAll('.langs button').forEach(b => { b.onclick = () => { setLang(b.dataset.l); store.set('aib-lab-lang', lang()); words(); game.rechart(); for (const k in rigs) games[k].attach(rigs[k]); wake(); }; });
if (Q.get('light') || store.get('aib-lab-light')) { light = true; body.classList.add('light', 'ready'); }
words(); if (!light) start();
if (light) land();
