// The manual's pages: routing, figures, demos and the interactive board, fuse and pin tools.
(function () {
const L = window.SandboxLearn, K = L.kit, h = K.h, md0 = K.md, TF = window.TrainerFigs, IMG = window.ManualImages;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SITE = 'https://me2110.martinjacobson.com/', SANDBOX = SITE + 'me2110-logic-sandbox/';
const CON = new Set(L.con.map(e => e.id)), LIB = new Map(L.lib.map(e => [e.id, e])), ENTRY = id => L.con.find(e => e.id === id) || LIB.get(id);
const href = id => CON.has(id) ? '#' + id : '#fn-' + id;
// learn text links ([[id|text]]) become links between chapters
const md = s => md0(s).replace(/<a href="#" class="llink" data-go="([\w.]+)">/g, (_, id) => `<a href="${href(id)}">`);

// ------------------------------------------------------------------ chapters
const src = $('#content'), book = $('#book'), nav = $('#toc'), chapters = [];
const secs = [...src.content.children], at = secs.findIndex(s => s.id === 'telemetry-live');
const libSecs = L.lib.map(e => { const s = h('section', { id: 'fn-' + e.id, 'data-g': 'Library functions', 'data-t': e.nav || e.title, 'data-fn': e.id }); return s; });
secs.splice(at, 0, ...libSecs);
secs.forEach((el, i) => chapters.push({ el, id: el.id, title: el.dataset.t, group: el.dataset.g, i }));
const groups = [...new Set(chapters.map(c => c.group))];
chapters.forEach(c => { const e = c.el.dataset.fn || c.el.dataset.full || c.el.dataset.con, x = e && ENTRY(e); c.num = `${groups.indexOf(c.group) + 1}.${chapters.filter(k => k.group === c.group).indexOf(c) + 1}`;
  c.hay = (c.title + ' ' + c.el.textContent + ' ' + (x ? [x.title, x.keys, x.sum, ...(x.how || []), ...(x.watch || [])].join(' ') : '')).toLowerCase(); c.head = (c.title + ' ' + (x ? x.keys || '' : '')).toLowerCase(); });

// ------------------------------------------------------------------ running animations: only while on screen
let live = [], raf = 0, last = 0;
function loop(t) { raf = requestAnimationFrame(loop); const dt = last ? Math.min(50, t - last) : 16; last = t; for (const a of live) if (a.vis && !a.paused && a.api.tick) try { a.api.tick(dt); } catch (e) { console.error(e); a.paused = true; } }
const seen = new IntersectionObserver(es => es.forEach(e => { const a = live.find(k => k.box === e.target); if (a) a.vis = e.isIntersecting; }), { rootMargin: '80px' });
function stopAll() { live.forEach(a => { seen.unobserve(a.box); if (a.api.stop) try { a.api.stop(); } catch (_) { } }); live = []; }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function demoBox(title, hint, make, alt) {
  const box = h('div', { class: 'ldemo' }), head = h('div', { class: 'ldemohead' }, h('span', null, title), hint ? h('span', { class: 'ldemohint' }, hint) : null, h('span', { class: 'grow' }));
  const wrap = h('div', { class: 'ldemowrap', role: 'group', 'aria-label': title }, head, box);
  let api = null; try { api = make(box); } catch (e) { console.error(e); box.append(h('p', null, 'This demo did not start.')); }
  box.querySelectorAll('canvas').forEach(c => c.setAttribute('aria-label', alt || `Animation: ${title}. The controls and readouts below give the same information as text.`));
  if (api && api.tick) {
    const a = { box: wrap, api, vis: false, paused: false }; live.push(a); seen.observe(wrap); if (reduce) { try { api.tick(16); } catch (_) { } a.paused = true; }
    const b = h('button', { type: 'button', class: 'btn small lpause', onclick: () => { a.paused = !a.paused; b.textContent = a.paused ? 'Play' : 'Pause'; } }, a.paused ? 'Play' : 'Pause'); head.append(b);
  }
  return wrap;
}
const demoOf = (id, title) => { const e = ENTRY(id); return e.demo ? demoBox(title || (e.demoTitle && e.demoTitle !== 'Try it' ? e.demoTitle : 'Interactive model: ' + (e.nav || e.title)), e.demoHint, b => e.demo(b, K), e.demoAlt) : h('span'); };

// ------------------------------------------------------------------ code
const hi = window.ManualHighlight;
async function copy(b, text) { try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch (_) { b.textContent = 'Copy blocked'; } setTimeout(() => b.textContent = 'Copy', 1400); }
function code(text, run, plain) {
  const cb = h('button', { type: 'button', class: 'btn small', onclick: () => copy(cb, text) }, 'Copy');
  const rb = run ? h('a', { class: 'btn small primary', href: SANDBOX + '#from-state-builder', target: '_blank', rel: 'noopener', onclick: () => {
    // same hand-off the State Builder uses: shared browser storage on the course site, and the clipboard elsewhere
    try { localStorage.setItem('me2110handoff', JSON.stringify({ to: 'logic-sandbox', from: 'manual', code: text, at: Date.now() })); } catch (_) { }
    try { navigator.clipboard.writeText(text).catch(() => { }); } catch (_) { }
  } }, 'Run in the Logic Sandbox') : null;
  return h('div', { class: 'lcodewrap' }, h('pre', { class: 'lcode', tabindex: '0', 'aria-label': 'Code' , html: plain ? h('span', null, text).innerHTML : hi(text), style: plain ? 'white-space:pre-wrap;overflow-wrap:anywhere' : null }), h('div', { class: 'lcodebar' }, rb, cb));
}

// ------------------------------------------------------------------ parts of a Learn entry
function body(e, only) {
  const out = [], on = k => !only || only.includes(k), list = (cls, t, a) => h('div', { class: 'lbox ' + cls }, h('h4', null, t), h('ul', null, a.map(w => h('li', { html: md(w) }))));
  if (e.params && on('params')) out.push(h('h3', null, 'Parameters'), h('table', { class: 'params' }, h('tr', null, ['Name', 'Type', 'Value'].map(x => h('th', null, x))), e.params.map(([n, t, d]) => h('tr', null, h('td', null, h('code', null, n)), h('td', null, t), h('td', { html: md(d) })))));
  if (e.returns && on('returns')) out.push(h('h3', null, 'Returns'), h('p', { html: md(e.returns) }));
  if (e.how && on('how')) { out.push(h('h3', null, e.howTitle || 'Principle of operation')); e.how.forEach(p => out.push(h('p', { html: md(p) }))); }
  if (e.table && on('how')) out.push(h('div', { class: 'scroll' }, h('table', null, h('tr', null, e.table.head.map(x => h('th', null, x))), e.table.rows.map(r => h('tr', null, r.map(c => h('td', null, c)))))));
  if (e.steps && on('steps')) out.push(h('ol', null, e.steps.map(s => h('li', { html: md(s) }))));
  if (e.watch && on('watch')) out.push(list('watch', 'Common errors and limits', e.watch));
  if (e.trade && on('trade')) out.push(list('trade', 'Trade-offs', e.trade));
  if (e.code && on('code')) out.push(h('h3', null, e.codeTitle || 'Example sketch'), code(e.code, true));
  if (e.builder && on('builder')) out.push(h('h3', null, 'State Builder equivalent'), ...[].concat(e.builder.text).map(p => h('p', { html: md(p) })), h('p', null, h('a', { href: SITE + 'me2110-state-builder/' }, 'Open the State Builder')));
  if (e.see && on('see')) out.push(h('p', { class: 'see' }, 'See also: ', e.see.map((id, i) => { const t = ENTRY(id); return t ? [i ? ', ' : '', h('a', { href: href(id) }, t.nav || t.title)] : []; }).flat()));
  return out;
}

// ------------------------------------------------------------------ interactive board
const CONN = {
  '#1': ['Track (input)', 'Two terminals, GND and D37. The competition track connects them for the duration of the match.', 'outputs-gate'],
  '#2': ['12 V supply (power)', 'The 12 V, 6 A supply connects here. It powers the entire board through the #3 Power Switch.', 'safety'],
  '#3': ['#3 Power Switch', 'Connects 12 V power to the board. Turn it OFF before moving any wire. It is also the emergency stop.', 'safety'],
  '#4': ['Motors M1 and M2 (output)', 'Two DC motors connect here. A driver chip on the board, the L298, sets the direction and speed of each one.', 'motors'],
  '#5': ['Switch #5', 'Disconnected. Its position has no effect.', 'safety'],
  '#6': ['Digital outputs DO1 to DO4 (output)', 'Solenoids and pneumatic valves connect here. Each output is on (12 V) or off.', 'solenoids'],
  '#7': ['Encoder port (input)', 'GND, ENCB, ENCA and 3.3 V. Without an encoder, ENCA is switch input 2 and ENCB is switch input 3.', 'encoder'],
  '#8': ['SPI port (input)', 'Four signal pins. By default they are switch inputs 4 to 7. Use GND on #7 for the return wires.', 'switches'],
  '#9': ['Ultrasonic sensor (input)', '3.3 V, TRIG, ECHO and GND, in the same order as the sensor.', 'ultrasonic'],
  '#10': ['IR receiver (input)', 'Optional. The library does not use it.', null],
  '#11': ['Analog port (input)', 'A0 and A1. Switch inputs 8 and 9, which are less reliable than inputs 2 to 7.', 'switches'],
  '#12': ['Potentiometer (input)', 'GND, A2 for the wiper, and 3.3 V.', 'potentiometer'],
  '#13': ['LIDAR (input)', '3.3 V, SDA and SCL. It has no GND terminal, so connect GND at another connector.', 'lidar'],
};
const NS = 'http://www.w3.org/2000/svg', sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
function boardTool() {
  const svg = TF.create({ crop: 'board', alt: 'The ME2110 driver board with numbered connectors.' }), out = h('div', { class: 'pickout', 'aria-live': 'polite' }), btns = {}, rects = {};
  svg.removeAttribute('role');
  function pick(id) { for (const k in rects) { rects[k].classList.toggle('on', k === id); btns[k].setAttribute('aria-pressed', k === id); } const c = CONN[id]; out.replaceChildren(h('b', null, id === '#3' || id === '#5' ? c[0] : `${id} ${c[0]}`), h('p', null, c[1]), c[2] ? h('a', { href: '#' + c[2] }, 'Go to ' + chapters.find(k => k.id === c[2]).title) : ''); }
  for (const id in CONN) { const b = TF.BLOCKS[id]; const r = rects[id] = sv('rect', { x: b.x - 8, y: b.y - 8, width: b.w + 16, height: b.h + 16, rx: 7, class: 'hot' }, svg); r.addEventListener('click', () => pick(id)); btns[id] = h('button', { type: 'button', class: 'chip', onclick: () => pick(id) }, id); }
  pick('#4'); return h('div', { class: 'tool' }, svg, h('div', { class: 'chips' }, Object.values(btns)), out);
}
// the Logic Sandbox board with its live output indicators
function liveTool() {
  const svg = sv('svg', { class: 'tfig', role: 'img', 'aria-label': 'Live model of the driver board outputs' }); window.SandboxBoard.build(svg); svg.setAttribute('viewBox', '0 0 690 510');
  svg.querySelectorAll('.lead,.legend,rect.vpill[x="452"]').forEach(e => e.remove());
  const st = { m: { M1: 200, M2: 0 }, d: { D1: 0, D2: 0, D3: 0, D4: 0 }, track: true }; let t = 0, bl = false; const call = K.call('robot.moveMotor(1, 1, 200);'), P = {};
  ['PWR_1', 'PWR_2', 'PWR_TEENSY', 'PWR_L298', 'PWR_SENS', 'PWR_GATE', 'PWR_ENC'].forEach(k => P[k] = true);
  const upd = () => window.SandboxBoard.update(svg, { leds: { ...P, TRACK: st.track, LED23: st.track && (st.m.M1 > 0 || st.m.M1 < 0 && bl), LED22: st.track && (st.m.M2 > 0 || st.m.M2 < 0 && bl) }, motors: st.track ? st.m : { M1: 0, M2: 0 }, mos: st.track ? st.d : {}, inputs: { B1: st.track }, vals: {}, states: [] });
  const mot = n => K.seg({ label: 'Motor ' + n, options: [[200, 'Forward'], [0, 'Stop'], [-200, 'Reverse']], value: st.m['M' + n], on: v => { st.m['M' + n] = v; call.set(`robot.moveMotor(${n}, ${v < 0 ? 2 : 1}, ${Math.abs(v)});`); upd(); } }).el;
  const dos = [1, 2, 3, 4].map(n => K.toggle({ label: 'DO' + n, on: v => { st.d['D' + n] = v ? 1 : 0; call.set(`robot.digital(${n}, ${v ? 1 : 0});`); upd(); } }).el);
  const tr = K.toggle({ label: 'Track closed', value: true, on: v => { st.track = v; call.set(v ? 'Track closed: outputs follow the sketch.' : 'Track open: competition mode turns every output off.'); upd(); } }).el;
  upd(); return demoBox('Driver board outputs', 'Command an output and observe its LED and symbol on the board', box => { box.append(svg, call.el, K.row(mot(1), mot(2)), K.row(...dos, tr)); return { tick(dt) { t += dt; if (t > 100) { t = 0; bl = !bl; upd(); } } }; });
}

// ------------------------------------------------------------------ fuses. Position on the drawing follows the fuse map.
const FUSES = [['F1', 'Power 1: the Teensy, sensors, solenoids and valves', '3 A', 'PWR_1', 'LEDs 1, position 1'], ['F2', 'Power 2: the motor drivers', '4 A', 'PWR_2', 'LEDs 1, position 2'], ['F3', 'Teensy supply', '1 A', 'PWR_TEENSY', 'LEDs 1, position 3'], ['F4', 'L298 logic supply', '1.5 A', 'PWR_L298', 'LEDs 1, position 4'], ['F5', 'Motor 1', '3 A', null, 'None'], ['F6', 'Motor 2', '3 A', null, 'None'], ['F7', '5 V supply for the MOSFET gates (DO1 to DO4)', '1.5 A', 'PWR_GATE', 'LEDs 3, position 1'], ['F8', '3.3 V supply for the encoder', '250 mA', 'PWR_ENC', 'LEDs 3, position 2'], ['F9', '3.3 V supply for the ultrasonic sensor, LIDAR and potentiometer', '500 mA', 'PWR_SENS', 'LEDs 2, position 3'], ['F10', '3.3 V supply for a display (not used)', '500 mA', 'PWR_LCD', 'LEDs 2, position 4']];
function fuseTool() {
  const svg = TF.create({ crop: 'board', leds: true, alt: 'Status LEDs on the driver board.' }), out = h('div', { class: 'pickout', 'aria-live': 'polite' }), hot = {};
  // LEDs 1 is drawn right to left on the board: 2 1 over 4 3
  const swap = [['PWR_1', 310], ['PWR_2', 290], ['PWR_TEENSY', 310], ['PWR_L298', 290]]; swap.forEach(([id, x]) => svg.querySelectorAll(`[data-led="${id}"] circle`).forEach(c => c.setAttribute('cx', x)));
  const num = (x, y, s) => { const t = sv('text', { x, y, class: 'ledlbl', 'text-anchor': 'middle' }, svg); t.textContent = s; };
  num(324, 126, '1'); num(276, 126, '2'); num(324, 146, '3'); num(276, 146, '4'); num(441, 399, '1'); num(484, 399, '2');
  const chips = FUSES.filter(f => f[3]).sort((a, b) => a[4].localeCompare(b[4])).map(f => { const b = h('button', { type: 'button', class: 'chip', onclick: () => pick(f) }, f[4].replace('LEDs ', '').replace(', position ', '-')); hot[f[3]] = b; return b; });
  function pick(f) { svg.querySelectorAll('.led').forEach(l => { if (/^PWR/.test(l.dataset.led)) l.classList.toggle('on', l.dataset.led !== f[3]); }); for (const k in hot) hot[k].setAttribute('aria-pressed', k === f[3]);
    svg.querySelectorAll('.pickring').forEach(e => e.remove()); const c = svg.querySelector(`[data-led="${f[3]}"] circle`); sv('circle', { cx: c.getAttribute('cx'), cy: c.getAttribute('cy'), r: 11, class: 'pickring' }, svg);
    out.replaceChildren(h('b', null, `${f[4]} is off: check fuse ${f[0]} (${f[2]})`), h('p', null, `Protected circuit: ${f[1].replace(/^./, m => /^(Power|Teensy|L298|Motor)/.test(f[1]) ? m : m.toLowerCase())}.` + (f[0] === 'F1' || f[0] === 'F2' ? ' Verify the 12 V supply on #2 first.' : ''))); }
  svg.querySelectorAll('.led').forEach(l => { const f = FUSES.find(k => k[3] === l.dataset.led); if (f) { l.style.cursor = 'pointer'; l.addEventListener('click', () => pick(f)); } });
  pick(FUSES[8]); return h('div', { class: 'tool' }, svg, h('p', { class: 'pickhint' }, 'Select the LED that is off. Each label gives the LED group, then the position.'), h('div', { class: 'chips' }, chips), out);
}

const PINS = [['D0', '#8', 'Switch input 7, or SPI1 CS1', 'readButton(7)'], ['D1', '#8', 'Switch input 6, or SPI1 MISO1', 'readButton(6)'], ['D2', '#7', 'Encoder channel A, or switch input 2', 'encoderCount(), readButton(2)'], ['D3', '#7', 'Encoder channel B, or switch input 3', 'encoderCount(), readButton(3)'], ['D4', '#6', 'MOSFET output DO4', 'digital(4, ...)'], ['D5', '#6', 'MOSFET output DO3', 'digital(3, ...)'], ['D6', '#6', 'MOSFET output DO2', 'digital(2, ...)'], ['D7', '#6', 'MOSFET output DO1', 'digital(1, ...)'], ['D13', 'Teensy', 'Onboard LED, free for student use', 'digitalWrite(13, ...)'], ['A0 (D14)', '#11', 'Switch input 8', 'readButton(8)'], ['A1 (D15)', '#11', 'Switch input 9', 'readButton(9)'], ['A2 (D16)', '#12', 'Potentiometer wiper', 'readPOT()'], ['A4 (D18)', '#13', 'LIDAR data, SDA', 'readLIDAR()'], ['A5 (D19)', '#13', 'LIDAR clock, SCL', 'readLIDAR()'], ['D22', 'Board', 'Motor 2 status LED', 'moveMotor(2, ...)'], ['D23', 'Board', 'Motor 1 status LED', 'moveMotor(1, ...)'], ['D26', '#8', 'Switch input 5, or SPI1 MOSI1', 'readButton(5)'], ['D27', '#8', 'Switch input 4, or SPI1 SCK1', 'readButton(4)'], ['D28', '#4', 'Motor 1 direction, IN2', 'moveMotor(1, ...)'], ['D29', '#4', 'Motor 2 PWM, EN2', 'moveMotor(2, ...)'], ['D30', '#4', 'Motor 2 direction, IN4', 'moveMotor(2, ...)'], ['D31', '#4', 'Motor 2 direction, IN3', 'moveMotor(2, ...)'], ['D32', '#4', 'Motor 1 direction, IN1', 'moveMotor(1, ...)'], ['D33', '#4', 'Motor 1 PWM, EN1', 'moveMotor(1, ...)'], ['D34', '#9', 'Ultrasonic TRIG', 'readUltrasonic()'], ['D35', '#9', 'Ultrasonic ECHO', 'readUltrasonic()'], ['D36', '#10', 'IR receiver, optional', 'Not used'], ['D37', '#1', 'Track input, switch input 1', 'trackCircuit(), readButton(1)']];

// 3D views of the pneumatic circuit. Mounted when they scroll near the screen. On paper, the steps print as text.
function pneu(views, title) {
  const P3 = window.Pneumatics3D, el = h('div', { class: 'p3d', role: 'group', 'aria-label': title }); let v = null;
  const io = new IntersectionObserver(es => { if (!v && es.some(e => e.isIntersecting)) { io.disconnect(); try { v = P3.mount(el, { views, view: views[0], step: 0 }); } catch (e) { console.error(e); el.append(h('p', null, 'The 3D view did not start. Follow the figures on this page.')); } } }, { rootMargin: '300px' });
  io.observe(el); live.push({ box: el, api: { stop() { io.disconnect(); if (v) v.destroy(); } } });
  const pr = h('div', { class: 'printonly' }, views.map(id => { const w = P3.views.find(k => k.id === id); return [h('h4', null, w.name), h('ol', null, w.steps.map(s => h('li', { html: `<b>${s.title}.</b> ` + md0(s.text.join(' ')) + (s.quiz ? ` <i>${s.quiz.why}</i>` : '') })))]; }).flat());
  return h('div', { class: 'p3wrap' }, el, pr);
}

// ------------------------------------------------------------------ definitions
// The first use of each term in a chapter opens its definition. The terms come from the style guide.
const TERMS = window.ManualTerms, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), WORDS = new Map();
TERMS.forEach(t => t.m.forEach(w => WORDS.set(w.toLowerCase(), t)));
const TERMRE = new RegExp(`(?<![\\w-])(${[...WORDS.keys()].sort((a, b) => b.length - a.length).map(esc).join('|')})(s?)(?![\\w-])`, 'gi');
const PLAIN = 'a,b,code,pre,button,summary,h2,h3,h4,th,svg,.crumb,.eq,.sig,.tok-st,.ldemowrap,.tool,.wlwave,.p3wrap,.printonly,.todo';
function markTerms(s, id, fn) {
  // function pages leave out the basic terms: input, output, sketch
  const done = new Set(TERMS.filter(t => t.ch === id || fn && /^(Input|Output|Sketch)$/.test(t.t)));
  // a term in bold is defined on the spot
  $$('b', s).forEach(b => { const t = WORDS.get(b.textContent.trim().toLowerCase()); if (t) done.add(t); });
  const walk = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) if (walk.currentNode.data.trim() && !walk.currentNode.parentElement.closest(PLAIN)) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const parts = []; let at = 0;
    for (const m of n.data.matchAll(TERMRE)) {
      const t = WORDS.get(m[1].toLowerCase()), caps = /^[A-Z0-9]+$/.test(t.t) && m[1].length === t.t.length;
      if (done.has(t) || caps && m[1] !== t.t) continue;
      done.add(t); parts.push(n.data.slice(at, m.index), h('span', { class: 'gloss', role: 'button', tabindex: '0', 'aria-expanded': 'false', 'aria-haspopup': 'dialog', 'data-term': t.t }, m[0])); at = m.index + m[0].length;
    }
    if (parts.length) n.replaceWith(...parts, n.data.slice(at));
  }
}
let tip = null, tipFor = null;
function closeTerm(back) { if (!tip) return; const f = tipFor, t = tip; tip = tipFor = null; t.remove(); f.setAttribute('aria-expanded', 'false'); if (back) f.focus({ preventScroll: true }); }
function openTerm(el) {
  const same = tipFor === el; closeTerm(same); if (same) return;
  const t = TERMS.find(k => k.t === el.dataset.term), c = chapters.find(k => k.id === t.ch);
  tipFor = el; el.setAttribute('aria-expanded', 'true');
  tip = h('div', { class: 'termtip', role: 'dialog', 'aria-label': 'Definition of ' + t.t, tabindex: '-1' }, h('b', null, t.t), h('p', null, t.d), h('a', { href: '#' + t.ch }, 'Go to ' + c.title));
  document.body.append(tip);
  // below the word, or above it when there is no room, and always inside the page
  const rs = el.getClientRects(), r = rs[0], w = tip.offsetWidth, ht = tip.offsetHeight, vw = document.documentElement.clientWidth, up = r.bottom + ht + 16 > innerHeight && r.top - ht - 8 > 0;
  tip.style.left = Math.max(12, Math.min(r.left, vw - w - 12)) + scrollX + 'px'; tip.style.top = (up ? r.top - ht - 8 : rs[rs.length - 1].bottom + 8) + scrollY + 'px';
  tip.focus({ preventScroll: true });
  tip.addEventListener('focusout', e => { if (tip && e.relatedTarget && !tip.contains(e.relatedTarget) && e.relatedTarget !== tipFor) closeTerm(); });
}
document.addEventListener('click', e => { const t = e.target.closest('.gloss'); if (t) openTerm(t); else if (tip && (!tip.contains(e.target) || e.target.closest('a'))) closeTerm(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && tip) closeTerm(true);
  else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('gloss')) { e.preventDefault(); openTerm(e.target); }
  // Tab past the link returns to the word, so the reading position is kept
  else if (e.key === 'Tab' && tip && tip.contains(document.activeElement) && (e.shiftKey || document.activeElement !== tip)) { e.preventDefault(); closeTerm(true); }
});
addEventListener('resize', () => closeTerm());

// ------------------------------------------------------------------ build one chapter
function make(c) {
  const s = c.el.cloneNode(true), d = c.el.dataset; let fig = 0;
  s.className = 'chapter' + (d.fn ? ' fn' : ''); s.removeAttribute('id');
  s.prepend(h('p', { class: 'crumb' }, c.group), h('h2', { class: 'ct', tabindex: '-1' }, d.fn ? ENTRY(d.fn).title : c.title));
  const e = d.fn || d.full ? ENTRY(d.fn || d.full) : null;
  if (e) { if (e.sig) s.append(h('pre', { class: 'sig' }, e.sig)); s.append(h('p', { class: 'lead', html: md(e.sum) })); if (e.demo) s.append(demoOf(e.id)); s.append(...body(e)); }
  const cap = (text, node, cls) => h('figure', { class: cls || '' }, node, h('figcaption', { html: `<b>Figure ${c.num}.${++fig}</b> ${text}` }));
  // in document order, so the figure numbers follow the page
  $$('m-fig,m-photo,m-an,m-tr,m-demo,m-body,m-board,m-live,m-fuses,m-pneu,pre', s).forEach(n => {
    const a = k => n.getAttribute(k), t = n.localName; let r = null;
    if (t === 'm-fig') r = cap(a('c'), TF.node(a('k')), 'wire ' + a('k'));
    else if (t === 'm-photo') { const w = IMG[a('s')].w, max = a('w') ? +a('w') : Math.min(w, 560); r = cap(a('c'), h('img', { src: IMG[a('s')].src, width: w, height: IMG[a('s')].h, alt: a('c'), style: `max-width:min(100%,${max}px)` }), 'photo'); }
    else if (t === 'm-an') r = demoBox(a('t'), a('d'), b => window.ManualAnims[a('k')](b, K));
    else if (t === 'm-tr') { const w = window.ManualTrainer[a('k')](); live.push({ box: w.el, api: { stop: w.stop } }); r = w.el; }
    else if (t === 'm-demo') r = demoOf(a('id'));
    else if (t === 'm-body') { n.replaceWith(...body(ENTRY(a('id')), a('only') ? a('only').split(',') : ['how', 'steps', 'watch', 'trade', 'code', 'builder', 'see'])); return; }
    else if (t === 'm-board') r = boardTool(); else if (t === 'm-live') r = liveTool(); else if (t === 'm-fuses') r = fuseTool();
    else if (t === 'm-pneu') r = pneu(a('views').split(','), a('t'));
    else if (n.closest('.lcodewrap,.ldemowrap') || n.classList.contains('sig')) return; else r = code(n.textContent, !!a('data-run'), a('data-lang') === 'text');
    n.replaceWith(r);
  });
  const ft = $('#fusetable', s); if (ft) ft.append(h('tr', null, ['Fuse', 'Protected circuit', 'Rating', 'Status LED'].map(x => h('th', null, x))), ...FUSES.map(f => h('tr', null, h('td', null, h('b', null, f[0])), h('td', null, f[1]), h('td', null, f[2]), h('td', null, f[4]))));
  const pt = $('#pintable', s); if (pt) { const rows = PINS.map(p => h('tr', null, h('td', null, h('b', null, p[0])), h('td', null, p[1]), h('td', null, p[2]), h('td', null, h('code', null, p[3])))); pt.append(h('tr', null, ['Pin', 'Connector', 'Function', 'Library call'].map(x => h('th', null, x))), ...rows); $('#pinfilter', s).addEventListener('input', ev => { const q = ev.target.value.trim().toLowerCase(); rows.forEach(r => r.hidden = q && !r.textContent.toLowerCase().includes(q)); }); }
  markTerms(s, c.id, d.fn);
  return s;
}

// ------------------------------------------------------------------ navigation
const label = c => c.el.dataset.fn ? h('code', null, c.title) : c.title;
let cur = null;
function show(id, focus) {
  const anchor = id, c = chapters.find(k => k.id === id) || chapters.find(k => k.el.querySelector('#' + CSS.escape(id || 'x'))) || chapters[0];
  if (c !== cur) {
    stopAll(); closeTerm(); cur = c; const s = make(c), p = chapters[c.i - 1], n = chapters[c.i + 1];
    s.append(h('nav', { class: 'pn', 'aria-label': 'Previous and next chapter' }, p ? h('a', { href: '#' + p.id }, h('span', null, 'Previous'), label(p)) : h('i'), n ? h('a', { href: '#' + n.id, class: 'nx' }, h('span', null, 'Next'), label(n)) : h('i')));
    book.replaceChildren(s); document.title = c.title + ' | ME2110 Mechatronics Manual'; $$('a', nav).forEach(a => a.id === 't-' + c.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const on = $('[aria-current]', nav); if (on) { const g = on.closest('details'); if (g) g.open = true; const r = on.getBoundingClientRect(), b = nav.getBoundingClientRect(); if (r.top < b.top || r.bottom > b.bottom) nav.scrollTop += r.top - b.top - 80; }
  }
  document.body.classList.remove('menu'); $('#menub').setAttribute('aria-expanded', 'false');
  const t = anchor !== c.id && anchor && book.querySelector('#' + CSS.escape(anchor)); if (t) t.scrollIntoView(); else scrollTo(0, 0);
  if (focus) $('h2.ct', book).focus({ preventScroll: true });
}
groups.forEach(g => nav.append(h('details', { open: g !== 'Library functions' }, h('summary', null, g), h('ul', null, chapters.filter(c => c.group === g).map(c => h('li', null, h('a', { href: '#' + c.id, id: 't-' + c.id }, label(c))))))));
const q = $('#q'), res = $('#results');
q.addEventListener('input', () => {
  const v = q.value.trim().toLowerCase(), ws = v.split(/\s+/); nav.hidden = !!v; res.hidden = !v; if (!v) return;
  const hits = chapters.filter(c => ws.every(w => c.hay.includes(w))).sort((a, b) => ws.every(w => b.head.includes(w)) - ws.every(w => a.head.includes(w)));
  res.replaceChildren(...(hits.length ? hits.map(c => h('a', { href: '#' + c.id }, label(c), h('span', null, c.group))) : [h('p', null, 'No matches.')]));
});
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('a', res); if (a) location.hash = a.getAttribute('href'); } if (e.key === 'Escape') { q.value = ''; q.dispatchEvent(new Event('input')); } });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const id = a.getAttribute('href').slice(1); if (location.hash.slice(1) === id) show(id, true); else location.hash = id; });
$('#menub').addEventListener('click', () => { const o = document.body.classList.toggle('menu'); $('#menub').setAttribute('aria-expanded', o); });
addEventListener('hashchange', () => show(location.hash.slice(1), true));
// print: the whole manual, each animation as a still. Hidden inside an embedded preview, where printing is blocked.
const pb = $('#printb'); if (window.top !== window) pb.hidden = true;
pb.addEventListener('click', () => { stopAll(); const all = chapters.map(make); book.replaceChildren(...all); live.forEach(a => { if (a.api.tick) try { a.api.tick(16); } catch (_) { } }); addEventListener('afterprint', () => { cur = null; show(location.hash.slice(1)); }, { once: true }); setTimeout(() => print(), 400); });
raf = requestAnimationFrame(loop);
window.ManualTest = { chapters, make, show };
show(location.hash.slice(1));
})();
