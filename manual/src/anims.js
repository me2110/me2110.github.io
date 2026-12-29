// Animations drawn for the manual. Same drawing kit (K) as the Logic Sandbox demos.
// Each entry: (box, K) => ({ tick(dt) }) or nothing for a static, control-driven figure.
(function () {
const A = window.ManualAnims = {};
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const line = (g, pts, color, lw = 3, dash) => { g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore(); };
const dot = (g, x, y, r, fill, stroke) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.6; g.stroke(); } };
// dots that travel along a polyline
function flow(g, pts, s, color, gap = 26, r = 3) {
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([L, d, pts[i - 1], pts[i]]); L += d; }
  for (let p = ((s % gap) + gap) % gap; p < L; p += gap) { const q = seg.find(k => p <= k[0] + k[1]); if (!q) continue; const f = (p - q[0]) / q[1]; dot(g, q[2][0] + (q[3][0] - q[2][0]) * f, q[2][1] + (q[3][1] - q[2][1]) * f, r, color); }
}

// ---------------------------------------------------------------- inputs and outputs, joined by a rule in the program
A.io = function (box, K) {
  const C = K.C, cv = K.canvas(620, 300), msg = K.msg(), P = '#1a1a1a'; let sw = 0, hand = 0, rule = 'm', demo = true, t = 0, s = 0, ang = 0, pull = 0;
  const hT = K.toggle({ label: 'Object within 10 cm', on: v => { demo = false; sw = 0; hand = v ? 1 : 0; say(); draw(); } });
  const seg = K.seg({ label: 'Rule in the program', options: [['m', 'Switch runs the motor'], ['s', 'Object energizes the solenoid'], ['n', 'No rule']], value: rule, on: v => { demo = false; rule = v; sw = 0; say(); draw(); } });
  box.append(cv.el, K.row(K.hold('Hold to press the switch', () => { demo = false; sw = 1; say(); draw(); }, () => { demo = false; sw = 0; say(); draw(); }), hT.el), K.row(seg.el), msg.el);
  const mot = () => rule === 'm' && sw, sol = () => rule === 's' && hand ? 1 : 0;
  function say() {
    msg.set(mot() ? 'The switch is an input. It sends a pressed signal to the Teensy, the program applies the rule, and the motor output turns on.' : sol() ? 'The distance sensor is an input. It reports an object within 10 cm, the program applies the rule, and the solenoid output turns on.' : sw || hand ? 'The input changed, but no rule in the program uses it. Every output remains off.' : 'No input meets the condition in the rule, so every output is off.');
  }
  function draw() {
    const g = cv.ctx; cv.clear(); const Y = [106, 222];
    const wire = (pts, live, col) => { line(g, pts, live ? col : '#c7ccd2', live ? 5 : 3); if (live) flow(g, pts, s, '#fff', 20, 1.8); };
    g.fillStyle = '#eef4fb'; K.rr(g, 4, 4, 184, 292, 12); g.fill(); g.fillStyle = '#fdf6e3'; K.rr(g, 432, 4, 184, 292, 12); g.fill();
    K.text(g, 'Inputs', 96, 24, { size: 18, weight: 700, align: 'center', color: C.navy }); K.text(g, 'signals in', 96, 45, { size: 15, align: 'center', color: C.text });
    K.text(g, 'Outputs', 524, 24, { size: 18, weight: 700, align: 'center', color: C.navy }); K.text(g, 'power out', 524, 45, { size: 15, align: 'center', color: C.text });
    wire([[150, Y[0]], [236, Y[0]]], sw, C.blue); wire([[150, Y[1]], [236, Y[1]]], hand, C.blue); wire([[384, Y[0]], [468, Y[0]]], mot(), C.bad); wire([[384, Y[1]], [468, Y[1]]], sol(), C.bad);
    // the driver board with the Teensy and its rule
    g.fillStyle = '#0f2d4d'; K.rr(g, 236, 64, 148, 204, 12); g.fill(); K.text(g, 'Driver board', 310, 84, { size: 15, weight: 650, align: 'center', color: '#fff' });
    g.fillStyle = '#0f7a43'; K.rr(g, 250, 102, 120, 148, 8); g.fill(); K.text(g, 'Teensy', 310, 120, { size: 16, weight: 700, align: 'center', color: '#fff' });
    const act = mot() || sol(); g.fillStyle = act ? '#fdf3d3' : '#fff'; K.rr(g, 258, 136, 104, 104, 6); g.fill(); if (act) { g.strokeStyle = '#EAAA00'; g.lineWidth = 3; g.stroke(); }
    const L = rule === 'm' ? ['if pressed,', 'run the', 'motor'] : rule === 's' ? ['if < 10 cm,', 'energize', 'solenoid'] : ['no rule']; K.text(g, 'Program', 310, 152, { size: 15, weight: 700, align: 'center', color: C.navy }); L.forEach((x, i) => K.text(g, x, 310, 177 + i * 21, { size: 15, align: 'center', color: C.text }));
    // switch: lever arm over a button
    g.strokeStyle = P; g.lineWidth = 2; g.fillStyle = '#3a4149'; K.rr(g, 66, Y[0] - 8, 70, 30, 4); g.fill(); g.stroke(); g.fillStyle = C.bad; g.fillRect(100, Y[0] - (sw ? 11 : 16), 9, sw ? 4 : 9); line(g, [[68, Y[0] - 10], [132, Y[0] - (sw ? 13 : 28)]], P, 3); line(g, [[136, Y[0]], [150, Y[0]]], P, 3);
    K.text(g, 'Switch', 96, Y[0] + 40, { size: 16, weight: 650, align: 'center', color: C.text });
    // distance sensor and hand
    g.fillStyle = '#2f6db5'; K.rr(g, 92, Y[1] - 24, 44, 48, 4); g.fill(); g.stroke(); for (const y of [-11, 11]) dot(g, 104, Y[1] + y, 9, '#d6dae0', P); line(g, [[136, Y[1]], [150, Y[1]]], P, 3);
    for (let k = 0; k < 3; k++) { g.strokeStyle = hand ? C.blue : '#aab1ba'; g.lineWidth = 2.4; g.beginPath(); g.arc(96, Y[1], 16 + k * 10, Math.PI - .5, Math.PI + .5); g.stroke(); }
    if (hand) { g.fillStyle = '#c98f6b'; K.rr(g, 28, Y[1] - 30, 16, 56, 7); g.fill(); g.strokeStyle = P; g.lineWidth = 1.6; g.stroke(); }
    g.strokeStyle = P; g.lineWidth = 2; K.text(g, 'Distance sensor', 96, Y[1] + 42, { size: 16, weight: 650, align: 'center', color: C.text });
    // motor and wheel
    g.fillStyle = '#d6dae0'; K.rr(g, 468, Y[0] - 17, 52, 34, 6); g.fill(); g.stroke(); line(g, [[520, Y[0]], [546, Y[0]]], P, 5); dot(g, 562, Y[0], 24, '#fff', P); for (const k of [0, 1.571]) line(g, [[562 - 20 * Math.cos(ang + k), Y[0] - 20 * Math.sin(ang + k)], [562 + 20 * Math.cos(ang + k), Y[0] + 20 * Math.sin(ang + k)]], mot() ? '#0f7a43' : '#8a929b', 3);
    K.text(g, mot() ? 'Motor: on' : 'Motor: off', 524, Y[0] + 42, { size: 16, weight: 650, align: 'center', color: mot() ? '#0f7a43' : C.text });
    // solenoid: the plunger pulls in
    const e = 40 - 26 * pull; g.strokeStyle = P; g.lineWidth = 2; g.fillStyle = '#e9ecef'; g.fillRect(526, Y[1] - 6, e, 12); g.strokeRect(526, Y[1] - 6, e, 12); g.fillRect(526 + e, Y[1] - 12, 6, 24); g.strokeRect(526 + e, Y[1] - 12, 6, 24); g.fillStyle = sol() ? '#EAAA00' : '#aeb5bd'; K.rr(g, 468, Y[1] - 18, 60, 36, 5); g.fill(); g.stroke();
    K.text(g, sol() ? 'Solenoid: on' : 'Solenoid: off', 524, Y[1] + 42, { size: 16, weight: 650, align: 'center', color: sol() ? '#0f7a43' : C.text });
  }
  say(); draw();
  return { tick(dt) { s += dt * .05; if (demo) { t += dt; const v = t % 4400 > 2000 ? 1 : 0; if (v !== sw) { sw = v; say(); } } if (mot()) ang += dt * .006; pull += (sol() - pull) * Math.min(1, dt / 60); draw(); } };
};

// ---------------------------------------------------------------- three wiring mistakes, each beside its correct wiring
A.shorts = function (box, K) {
  const C = K.C, cv = K.canvas(620, 300), msg = K.msg(), P = '#1a1a1a', RED = '#d0281c', OK = '#0f7a43', G = '#27ae60'; let sc = 'short', wrong = true, t = 0, s = 0;
  const seg = K.seg({ label: 'Wiring fault', options: [['short', '3.3 V to GND'], ['high', '12 V on a signal'], ['swap', 'Reversed 3.3 V and GND']], value: sc, on: v => { sc = v; t = 0; draw(); } });
  const seg2 = K.seg({ label: 'Wiring', options: [[1, 'Incorrect'], [0, 'Correct']], value: 1, on: v => { wrong = !!v; t = 0; draw(); } });
  box.append(K.row(seg.el), cv.el, K.row(seg2.el), msg.el);
  const Y = [70, 122, 174, 226];
  const S = {
    short: { terms: [['GND', P], ['ENCB', G], ['ENCA', G], ['3.3 V', RED]], sup: ['3.3 V supply', 3], tee: 2, w: [[3, 0], [2, 0]] },
    high: { terms: [['12 V', RED], ['ENCB', G], ['ENCA', G], ['GND', P]], sup: ['12 V supply', 0], tee: 2, w: [[0, 2], [2, 3]] },
    swap: { terms: [['3.3 V', RED], ['TRIG', G], ['ECHO', G], ['GND', P]], sup: ['3.3 V supply', 0], tee: 1.5 },
  };
  let said = '';
  function say(x) { if (x !== said) msg.set(said = x, ''); }
  function draw() {
    const g = cv.ctx, k = S[sc], u = t % 4800, on = u > 1100, fail = wrong && u > 1900; cv.clear();
    const T = (x, y, str, o) => K.text(g, str, x, y, { size: 15, weight: 600, align: 'center', color: C.text, ...o });
    const wire = (pts, col, live, hot) => { line(g, pts, hot ? RED : col, hot ? 7 : 4); if (live) flow(g, pts, s, hot ? '#fff' : '#ffd84d', 18, 2.2); };
    // board: the supply with its fuse, the Teensy and the terminal block
    g.fillStyle = '#0f2d4d'; K.rr(g, 4, 20, 226, 262, 12); g.fill(); T(116, 38, 'Driver board', { color: '#fff', size: 14 });
    const sy = Y[k.sup[1]], shorted = sc === 'short' && fail; const feed = on && !shorted;
    line(g, [[98, sy], [206, sy]], shorted ? '#5b6876' : '#e8685e', 4); if (sc === 'short' && wrong && on && !fail) flow(g, [[98, sy], [206, sy]], s, '#fff', 18, 2.2);
    g.fillStyle = '#e8edf3'; K.rr(g, 12, sy - 15, 92, 30, 5); g.fill(); T(58, sy, k.sup[0], { size: 13.5 });
    g.fillStyle = shorted ? '#ffd9d5' : '#fff'; K.rr(g, 130, sy - 11, 46, 22, 4); g.fill(); g.strokeStyle = shorted ? RED : '#fff'; g.lineWidth = 2; g.stroke();
    if (shorted) { line(g, [[134, sy], [147, sy - 3]], P, 2.4); line(g, [[159, sy + 3], [172, sy]], P, 2.4); } else line(g, [[134, sy], [172, sy]], P, 2.4);
    T(153, sy + 24, shorted ? 'fuse open' : 'fuse', { size: 14, color: shorted ? '#ffb3ab' : '#fff' });
    const ty = sc === 'swap' ? 148 : Y[2], dead = sc === 'high' && fail; for (const i of sc === 'swap' ? [1, 2] : [2]) line(g, [[118, Y[i]], [206, Y[i]]], dead ? RED : G, dead ? 7 : 4);
    g.fillStyle = dead ? '#5a5f66' : OK; K.rr(g, 24, ty - 25, 96, 50, 6); g.fill(); T(72, ty - (dead ? 9 : 0), 'Teensy', { color: '#fff', size: 16 }); if (dead) T(72, ty + 11, 'destroyed', { color: '#ffb3ab', size: 14 });
    g.fillStyle = '#2e8f57'; K.rr(g, 198, 48, 34, 200, 4); g.fill(); k.terms.forEach(([n, c], i) => { g.fillStyle = '#d8ddd9'; g.fillRect(205, Y[i] - 10, 20, 20); line(g, [[210, Y[i]], [220, Y[i]]], '#59615c', 2.4); });
    const lab = (i) => { const [n, c] = k.terms[i]; g.fillStyle = '#fff'; g.fillRect(238, Y[i] - 28, 50, 18); K.text(g, n, 240, Y[i] - 18, { size: 15, weight: 700, mono: true, color: c === G ? '#167a41' : c }); };
    if (sc === 'swap') {
      const hot = fail, map = wrong ? [3, 1, 2, 0] : [0, 1, 2, 3];
      map.forEach((to, i) => { const p = [[232, Y[i]], [300, Y[i]], [400, Y[to]], [452, Y[to]]]; const pw = i === 0 || i === 3; wire(i === 3 ? p.slice().reverse() : p, k.terms[i][1], on && pw, on && pw && wrong); });
      g.fillStyle = hot ? '#e8685e' : '#2f6db5'; K.rr(g, 452, 50, 112, 196, 8); g.fill(); g.strokeStyle = hot ? RED : P; g.lineWidth = 2; g.stroke(); for (const y of [98, 198]) dot(g, 526, y, 28, '#d6dae0', P);
      k.terms.forEach(([n], i) => K.text(g, n, 458, Y[i], { size: 13, weight: 700, mono: true, color: '#fff' }));
      T(508, 268, hot ? 'Sensor overheats' : 'Distance sensor', { size: 16, color: hot ? RED : C.text });
      if (hot) for (const x of [462, 490, 518]) { const r = (s * .5) % 8; line(g, [[x, 42 - r], [x + 5, 34 - r], [x - 3, 26 - r], [x + 3, 18 - r]], RED, 2.6); }
      say(wrong ? 'Incorrect: 3.3 V and GND are reversed at the sensor. Reverse current flows through the sensor, which overheats and fails.' : 'Correct: each wire connects two terminals with the same name. Verify both labels before tightening.');
    } else {
      const [a, b] = k.w[wrong ? 0 : 1], ta = 118, tb = 178, live = on && (wrong ? !shorted : true), hot = on && wrong && !shorted;
      const pa = [[232, Y[a]], [300, Y[a]], [380, ta], [440, ta]], pb = [[440, tb], [380, tb], [300, Y[b]], [232, Y[b]]];
      // keep the two wires from crossing: the upper terminal takes the upper lead
      const up = Y[a] < Y[b]; if (!up) { pa[2][1] = pa[3][1] = tb; pb[0][1] = pb[1][1] = ta; }
      wire(pa, k.terms[a][1], live, hot); wire(pb, sc === 'high' && wrong ? G : k.terms[b][1], live, hot);
      // switch: a gap that the lever closes
      g.fillStyle = '#eef0f3'; K.rr(g, 440, 96, 110, 104, 8); g.fill(); g.strokeStyle = P; g.lineWidth = 2; g.stroke();
      const cc = hot ? RED : P; line(g, [[440, 118], [492, 118], [492, 128]], cc, 4); line(g, [[440, 178], [492, 178], [492, 168]], cc, 4); dot(g, 492, 128, 4.5, cc); dot(g, 492, 168, 4.5, cc); line(g, [[492, 168], on ? [492, 128] : [522, 134]], cc, 5);
      T(495, 220, on ? 'Switch pressed' : 'Switch open', { size: 16 });
      if (sc === 'short') say(wrong ? (shorted ? 'The fuse opened. Every sensor on this 3.3 V supply is unpowered until the fuse is replaced.' : on ? 'Pressed: the switch connects 3.3 V directly to GND. No component limits the current, which is a short circuit.' : 'Incorrect: the switch is connected between 3.3 V and GND. The fault has no effect until the switch is pressed.') : 'Correct: the switch is connected between a signal terminal and GND. Pressing it changes the signal to 0 V, and the pull-up resistor limits the current.');
      else say(wrong ? (dead ? 'The Teensy is destroyed. Its signal terminals accept 3.3 V at most and have no fuse.' : on ? 'Pressed: the switch applies 12 V to a signal terminal.' : 'Incorrect: the switch is connected between 12 V and a signal terminal.') : 'Correct: the switch is connected between a signal terminal and GND. The 12 V terminal is unused.');
    }
    k.terms.forEach((_, i) => lab(i));
    g.fillStyle = wrong ? RED : OK; K.rr(g, 526, 4, 90, 26, 13); g.fill(); T(571, 17, wrong ? 'Incorrect' : 'Correct', { color: '#fff', size: 15, weight: 700 });
  }
  t = 1200; draw();
  return { tick(dt) { t += dt; s += dt * .06; draw(); } };
};

// ---------------------------------------------------------------- how a robot works: read, decide, act, repeat
A.robot = function (box, K) {
  const C = K.C, cv = K.canvas(620, 336), msg = K.msg(), LIM = 20, FAR = 56, V = .0032; // V: cm per ms
  let st = 0, t = 0, d = FAR, r = null, yes = false, mot = 0, pass = 0, ang = 0, gnd = 0, away = false, still = 0, auto = true, run = false, slow = true, stop = null, seen = 0;
  const T = () => slow ? 1100 : 60, P = '#1a1a1a';
  const sP = K.stat('Passes of loop()', '0'), sR = K.stat('Last reading', 'none'), sM = K.stat('Motor', 'off');
  const play = K.btn('Hold', () => { auto = !auto; play.textContent = auto ? 'Hold' : 'Run'; });
  const next = K.btn('Next step', () => { auto = false; play.textContent = 'Run'; run = true; if (performance.now() - seen > 250) { while (run) adv(16); draw(); } }, 'primary');
  box.append(cv.el, K.row(next, play, K.seg({ label: 'Loop speed', options: [[1, 'slow'], [0, 'fast']], value: 1, on: v => { slow = !!v; t = 0; stop = null; say(); draw(); } }).el, K.btn('Increase the distance', () => { away = true; draw(); })), K.stats(sP, sR, sM), msg.el);
  // the path the marker takes into each step
  const into = () => st === 0 ? [[50, 88], [50, 88]] : st === 1 ? (pass <= 1 ? [[92, 88], [132, 88]] : mot ? [[612, 46], [618, 46], [618, 190], [196, 190], [196, 116]] : [[545, 156], [545, 190], [196, 190], [196, 116]]) : st === 2 ? [[260, 88], [286, 88]] : yes ? [[418, 88], [448, 88], [448, 132], [478, 132]] : [[418, 88], [448, 88], [448, 46], [478, 46]];
  const MOVE = .4;
  function arrive() {
    if (st === 1) { r = Math.max(0, Math.round(d)); sR.set(r + ' cm'); }
    if (st === 2) yes = r < LIM;
    if (st === 3) { const was = mot; mot = yes ? 0 : 1; if (was && !mot) stop = d; if (mot) stop = null; sM.set(mot ? 'on' : 'off', mot ? 'good' : ''); }
    say();
  }
  function say() {
    if (!slow) return msg.set(stop !== null ? `The robot stopped at ${Math.round(stop)} cm. With a short pass time, the overshoot is less than 1 cm.` : 'The three steps now repeat about 5 times per second. The Teensy completes thousands of passes per second.');
    msg.set(st === 0 ? 'Power-up: setup() runs once and configures the robot.' : st === 1 ? `Read: the distance sensor reports ${r} cm.` : st === 2 ? (yes ? `Decide: ${r} cm is under ${LIM} cm, so the condition is true.` : `Decide: ${r} cm is not under ${LIM} cm, so the condition is false.`) : mot ? 'Act: command the motor on. The next pass of loop() then begins.' : stop !== null ? `Act: stop the motor. The robot stopped at ${Math.round(stop)} cm, not ${LIM}, because it continued to move between readings.` : 'Act: command the motor off. The next pass of loop() then begins.');
  }
  function adv(dt) {
    const a = t / T(); t += dt; const b = t / T();
    if (a < MOVE && b >= MOVE) arrive();
    if (mot) { d = Math.max(1, d - V * dt); gnd += V * dt; ang += dt * .006; still = 0; } else if (st) still += dt;
    if (still > 7000 && d < FAR) away = true;
    if (away) { d = Math.min(FAR, d + .03 * dt); if (d >= FAR) { away = false; still = 0; } }
    if (b >= 1) { if (run) run = false; t = 0; if (auto || b >= 1) { st = st === 3 ? 1 : st + 1; if (st === 1) sP.set((++pass).toLocaleString()); } }
  }
  function draw() {
    const g = cv.ctx, a = t / T(), here = k => slow && (a >= MOVE ? st === k : (st === 1 ? 3 : st - 1) === k && !(st === 1 && pass <= 1) || (st === 1 && pass <= 1 && k === 0 && a < MOVE)); cv.clear();
    const node = (x, y, w, h, on, dim) => { g.fillStyle = on ? '#fdf3d3' : '#fff'; K.rr(g, x, y, w, h, 9); g.fill(); g.strokeStyle = on ? '#EAAA00' : dim ? C.line2 : C.navy; g.lineWidth = on ? 3 : 2; g.stroke(); };
    const two = (x, y, a1, b1, dim) => { K.text(g, a1, x, y - 11, { size: 18, weight: 700, align: 'center', color: dim ? C.text3 : C.navy }); K.text(g, b1, x, y + 11, { size: 16, align: 'center', color: dim ? C.text3 : C.text }); };
    const arrow = (pts, live) => { const [p, q] = pts.slice(-2), k = Math.atan2(q[1] - p[1], q[0] - p[0]), c = live ? C.navy : '#aab1ba'; line(g, pts, c, 2.4); g.fillStyle = c; g.beginPath(); g.moveTo(q[0], q[1]); for (const z of [2.7, -2.7]) g.lineTo(q[0] + 10 * Math.cos(k + z), q[1] + 10 * Math.sin(k + z)); g.fill(); };
    g.fillStyle = C.fill || '#f4f6f8'; K.rr(g, 112, 4, 508, 204, 12); g.fill();
    arrow([[92, 88], [131, 88]], 1); arrow([[260, 88], [285, 88]], 1);
    const dec = r !== null; arrow([[418, 88], [448, 88], [448, 46], [477, 46]], !dec || !yes); arrow([[418, 88], [448, 88], [448, 132], [477, 132]], dec && yes);
    line(g, [[612, 46], [618, 46], [618, 190], [545, 190]], '#aab1ba', 2.4); arrow([[545, 156], [545, 190], [196, 190], [196, 117]], 1);
    node(8, 60, 84, 56, here(0)); two(50, 88, 'setup()', 'runs once');
    node(132, 60, 128, 56, here(1)); two(196, 88, '1. Read', r === null ? 'distance' : `distance ${r} cm`);
    g.beginPath(); g.moveTo(286, 88); g.lineTo(352, 36); g.lineTo(418, 88); g.lineTo(352, 140); g.closePath(); g.fillStyle = here(2) ? '#fdf3d3' : '#fff'; g.fill(); g.strokeStyle = here(2) ? '#EAAA00' : C.navy; g.lineWidth = here(2) ? 3 : 2; g.stroke(); K.text(g, '2. Decide', 352, 77, { size: 18, weight: 700, align: 'center', color: C.navy }); K.text(g, `< ${LIM} cm?`, 352, 99, { size: 16, align: 'center', color: C.text });
    node(478, 20, 134, 52, here(3) && !yes, dec && yes); two(545, 46, '3. Act', 'motor on', dec && yes);
    node(478, 106, 134, 52, here(3) && yes, !(dec && yes)); two(545, 132, '3. Act', 'motor off', !(dec && yes));
    K.text(g, 'no', 460, 34, { size: 18, weight: 700, align: 'center', color: C.text }); K.text(g, 'yes', 460, 148, { size: 18, weight: 700, align: 'center', color: C.text });
    g.fillStyle = C.fill || '#f4f6f8'; g.fillRect(246, 179, 248, 22); K.text(g, 'loop() repeats until power off', 370, 190, { size: 16, weight: 650, align: 'center', color: C.navy });
    if (!slow) flow(g, [[260, 88], [286, 88]], pass * 9, '#EAAA00', 13, 4);
    if (slow && a < MOVE && st) { const p = into(), L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); let u = a / MOVE * L.reduce((x, y) => x + y, 0), i = 0; while (i < L.length - 1 && u > L[i]) u -= L[i++]; const f = Math.min(1, u / (L[i] || 1)); dot(g, p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f, 7, '#EAAA00', P); }
    // the robot, the wall and the distance between them
    const gy = 316, rx = 128, wx = rx + d * 8; line(g, [[4, gy], [616, gy]], P, 2); for (let x = 616 - (gnd * 8) % 28; x > 4; x -= 28) line(g, [[x, gy + 4], [x - 7, gy + 12]], '#aab1ba', 1.6);
    g.fillStyle = '#d6dae0'; K.rr(g, 22, 262, 100, 36, 6); g.fill(); g.strokeStyle = P; g.lineWidth = 2; g.stroke(); g.fillStyle = '#0f7a43'; g.fillRect(44, 252, 44, 10); g.strokeRect(44, 252, 44, 10); g.fillStyle = C.navy; g.fillRect(116, 268, 12, 20);
    for (const x of [44, 100]) { dot(g, x, gy - 14, 14, '#fff', P); line(g, [[x - 11 * Math.cos(ang), gy - 14 - 11 * Math.sin(ang)], [x + 11 * Math.cos(ang), gy - 14 + 11 * Math.sin(ang)]], mot ? '#0f7a43' : '#8a929b', 3); }
    g.fillStyle = '#8a5a3c'; g.fillRect(wx, 232, 16, gy - 232); g.strokeStyle = P; g.lineWidth = 2; g.strokeRect(wx, 232, 16, gy - 232);
    const lx = rx + LIM * 8; line(g, [[lx, 240], [lx, gy]], C.bad, 1.6, [5, 5]); K.text(g, `${LIM} cm`, lx, 228, { size: 15, weight: 650, align: 'center', color: C.bad });
    if (slow ? st === 1 && a >= MOVE : true) for (let k = 0; k < 4; k++) { const x = rx + 8 + k * 14; if (x + 10 < wx) { g.strokeStyle = C.blue; g.lineWidth = 2.4; g.beginPath(); g.arc(rx, 278, x - rx + 6, -.5, .5); g.stroke(); } }
  }
  if (reduce) { auto = false; play.textContent = 'Run'; } say(); draw();
  return { tick(dt) { seen = performance.now(); if (auto || run) { adv(dt); draw(); } else if (away) { d = Math.min(FAR, d + .03 * dt); if (d >= FAR) away = false; draw(); } } };
};

// ---------------------------------------------------------------- PWM
A.pwm = function (box, K) {
  const C = K.C, cv = K.canvas(620, 262), call = K.call(), msg = K.msg();
  let spd = 128, load = 60, phase = 0, ang = 0, slow = 0;
  const sD = K.stat('Duty cycle'), sV = K.stat('Average voltage'), sM = K.stat('Motor');
  const s1 = K.slider({ label: 'Speed value', min: 0, max: 255, value: spd, wide: true, on: v => { spd = v; upd(); } });
  const s2 = K.slider({ label: 'Load', min: 20, max: 140, value: load, fmt: v => v < 55 ? 'light' : v < 100 ? 'medium' : 'heavy', on: v => { load = v; upd(); } });
  const pre = [0, 64, 128, 191, 255].map(v => K.btn(String(v), () => { spd = v; s1.set(v); upd(); }));
  box.append(call.el, cv.el, K.row(s1.el, ...pre), K.row(s2.el), K.stats(sD, sV, sM), msg.el);
  const turning = () => spd >= load;
  function upd() {
    call.set(`robot.moveMotor(1, 1, ${spd});`);
    sD.set(Math.round(spd / 2.55) + '%'); sV.set((spd / 255 * 12).toFixed(1) + ' V');
    sM.set(spd === 0 ? 'stopped' : turning() ? 'turning' : 'stalled', spd && !turning() ? 'bad' : turning() ? 'good' : '');
    msg.set(spd === 0 ? 'No pulses: the average voltage is 0 V and the motor coasts to a stop.' : !turning() ? 'Deadband: the average torque is too small to overcome friction, so the motor hums and does not turn.' : spd === 255 ? 'The output is on for the full cycle, which gives maximum speed and torque.' : `Each pulse still reaches 12 V. It is on for ${Math.round(spd / 2.55)}% of the cycle, and the motor responds to the average.`, spd && !turning() ? 'warn' : '');
    draw();
  }
  function draw() {
    const g = cv.ctx, x0 = 52, w = 400, y0 = 40, hh = 150, per = 100, d = spd / 255, Y = v => y0 + hh - v / 12 * hh;
    cv.clear(); K.text(g, 'Voltage at the motor', x0, 18, { size: 13, weight: 650, color: C.text });
    for (const v of [0, 6, 12]) { line(g, [[x0, Y(v)], [x0 + w, Y(v)]], C.line, 1); K.text(g, v + ' V', x0 - 8, Y(v), { align: 'right', size: 12, color: C.text3 }); }
    g.save(); g.beginPath(); g.rect(x0, 0, w, 262); g.clip();
    const pts = [];
    for (let k = -1; k < w / per + 1; k++) { const x = x0 + k * per + phase; if (d > 0) { g.fillStyle = 'rgba(234,170,0,.24)'; g.fillRect(x, Y(12), per * d, hh); } if (d >= 1) pts.push([x, Y(12)], [x + per, Y(12)]); else if (d <= 0) pts.push([x, Y(0)], [x + per, Y(0)]); else pts.push([x, Y(0)], [x, Y(12)], [x + per * d, Y(12)], [x + per * d, Y(0)], [x + per, Y(0)]); }
    line(g, pts, C.navy, 2.6);
    // one period, marked
    const px = x0 + per + phase;
    line(g, [[px, 206], [px + per, 206]], C.text2, 1.4); line(g, [[px, 201], [px, 211]], C.text2, 1.4); line(g, [[px + per, 201], [px + per, 211]], C.text2, 1.4);
    K.text(g, 'one cycle', px + per / 2, 219, { align: 'center', size: 12 });
    g.restore();
    line(g, [[x0, Y(12 * d)], [x0 + w, Y(12 * d)]], C.bad, 2, [7, 5]);
    K.text(g, `average ${(12 * d).toFixed(1)} V`, x0 + w - 4, Y(12 * d) + (d > .85 ? 13 : -11), { align: 'right', size: 12.5, weight: 700, color: C.bad });
    K.text(g, 'Shaded: output on. Time scale is about 10,000 times slower than actual.', x0, 246, { size: 12, color: C.text3 });
    const on = turning() && spd > 0, hum = spd > 0 && !on ? Math.sin(slow * .09) * .025 : 0;
    K.wheel(g, 542, 112, 52, ang + hum, on ? C.navy : spd ? C.bad : C.text3);
    K.text(g, on ? 'turning' : spd ? 'stalled' : 'stopped', 542, 186, { align: 'center', size: 13, weight: 650, color: on ? C.navy : spd ? C.bad : C.text3 });
  }
  upd();
  return { tick(dt) { slow += dt; phase = (phase + dt * .022) % 100; if (turning() && spd) ang += dt * .0065 * (spd - load * .7) / 180; draw(); } };
};

// ---------------------------------------------------------------- switch contacts
A.contact = function (box, K) {
  const C = K.C, cv = K.canvas(620, 270), msg = K.msg(); let nc = false, press = 0, p = 0, s = 0, cut = false;
  const sP = K.stat('D27 voltage'), sR = K.stat('readButton(4)');
  const seg = K.seg({ label: 'Signal wire on', options: [[0, 'NO'], [1, 'NC']], value: 0, on: v => { nc = !!v; } });
  const ct = K.toggle({ label: 'Cut the signal wire', on: v => { cut = v; } });
  box.append(cv.el, K.row(K.hold('Hold to press the lever', () => { press = 1; }, () => { press = 0; }), seg.el, ct.el), K.stats(sP, sR), msg.el);
  function draw() {
    const g = cv.ctx; cv.clear();
    const down = p > .72, closed = (nc ? p < .28 : down) && !cut;
    // housing
    g.fillStyle = '#eef0f3'; K.rr(g, 40, 82, 290, 118, 10); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 2; g.stroke();
    // external lever with roller
    const tipY = 34 + 26 * p; line(g, [[70, 78], [286, tipY + 12]], '#1a1a1a', 4); dot(g, 290, tipY, 13, '#fff', '#1a1a1a');
    // plunger
    const px = 188, py = 56 + 13 * p; g.fillStyle = '#c0392b'; g.fillRect(px - 8, py, 16, 58 + 8 * p); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.4; g.strokeRect(px - 8, py, 16, 58 + 8 * p);
    // contacts: NC above, NO below; the moving blade is hinged at COM
    const hx = 78, hy = 142, tx = 262, ty = 122 + 38 * Math.min(1, Math.max(0, (p - .28) / .44));
    line(g, [[hx, hy], [tx, ty]], '#7a4a12', 5); dot(g, hx, hy, 6, '#7a4a12'); dot(g, tx, ty, 7, '#EAAA00', '#7a4a12');
    dot(g, tx, 108, 7, '#d3d7dd', '#1a1a1a'); dot(g, tx, 175, 7, '#d3d7dd', '#1a1a1a');
    line(g, [[tx + 8, 108], [350, 108]], '#5a616c', 3); line(g, [[tx + 8, 175], [350, 175]], '#5a616c', 3); line(g, [[hx, hy + 6], [hx, 226]], '#5a616c', 3);
    K.text(g, 'NC', 302, 95, { size: 14, weight: 700, color: nc ? C.navy : C.text3 }); K.text(g, 'NO', 302, 190, { size: 14, weight: 700, color: nc ? C.text3 : C.navy }); K.text(g, 'COM', 90, 216, { size: 14, weight: 700, color: C.navy });
    // board
    g.fillStyle = '#0e2f4f'; K.rr(g, 470, 60, 130, 190, 12); g.fill();
    const yy = nc ? 108 : 175, sig = [[tx + 7, yy], [470, yy]], gnd = [[hx, 226], [hx, 238], [470, 238]];
    line(g, gnd, '#222', 4); line(g, [[350, yy], [470, yy]], cut ? '#fff' : '#27ae60', 4);
    if (cut) { line(g, [[350, yy], [396, yy]], '#27ae60', 4); line(g, [[424, yy + 7], [440, yy], [470, yy]], '#27ae60', 4); K.text(g, 'cut', 410, yy - 14, { align: 'center', size: 13, weight: 700, color: C.bad }); }
    K.text(g, 'D27', 484, yy, { size: 14, weight: 700, mono: true, color: '#fff' }); K.text(g, 'GND', 484, 238, { size: 14, weight: 700, mono: true, color: '#fff' });
    K.text(g, '3.3 V', 562, 78, { align: 'center', size: 12, weight: 600, color: '#ffb3a8' });
    line(g, [[562, 88], [562, 98]], '#ff8b7d', 2); line(g, [[562, 98], [555, 102], [569, 108], [555, 114], [569, 120], [562, 124], [562, yy], [526, yy]], '#ff8b7d', 2);
    K.text(g, 'pull-up', 540, 142, { align: 'center', size: 11, color: '#d8e2ec' });
    if (closed) flow(g, [[526, yy], [470, yy], [tx, yy], [tx, ty], [hx, hy], [hx, 238], [470, 238]], s, '#EAAA00', 30, 3.6);
    K.text(g, 'pressed', 40, 20, { size: 13, weight: 650, color: down ? C.navy : 'rgba(0,0,0,0)' });
    sP.set(closed ? '0 V' : '3.3 V'); sR.set(closed ? '1' : '0', closed ? 'good' : '');
    msg.set(cut ? 'The wire is cut, so no current flows. The pull-up holds the pin at 3.3 V and the input reads 0 in either switch position. With NC wiring, 0 is the same reading as a pressed switch, so the robot stops.' : closed ? 'Closed circuit: current flows from the pull-up through the contacts to GND and pulls the pin to 0 V.' : 'Open circuit: the pin has no connection to GND, so the pull-up holds it at 3.3 V.', cut && !nc ? 'warn' : '');
  }
  draw(); return { tick(dt) { p += Math.sign(press - p) * Math.min(Math.abs(press - p), dt / 140); s += dt * .05; draw(); } };
};

// ---------------------------------------------------------------- edges, pass by pass
A.edges = function (box, K) {
  const C = K.C, cv = K.canvas(620, 250), msg = K.msg(), call = K.call(), N = 14;
  const now = [0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0]; let i = 0, acc = 0, mode = 'rise', auto = true;
  const sT = K.stat('Actions with edge detection', '0'), sL = K.stat('Actions with level detection', '0');
  const play = K.btn('Run', () => { auto = !auto; lab(); });
  const lab = () => { play.textContent = auto ? 'Hold' : 'Run'; };
  const seg = K.seg({ label: 'Detect', options: [['rise', 'Rising edge'], ['fall', 'Falling edge']], value: mode, on: v => { mode = v; draw(); } });
  box.append(call.el, cv.el, K.row(K.btn('Next pass', () => { auto = false; lab(); step(); }, 'primary'), play, seg.el), K.stats(sT, sL), msg.el);
  const prev = k => k ? now[k - 1] : 0, isE = k => mode === 'rise' ? now[k] === 1 && prev(k) === 0 : now[k] === 0 && prev(k) === 1;
  function step() { i = (i + 1) % N; acc = 0; draw(); }
  function draw() {
    const g = cv.ctx, x0 = 92, cw = 37, X = k => x0 + k * cw; cv.clear();
    call.set(mode === 'rise' ? 'if (now == 1 && last == 0) { /* act once */ }' : 'if (now == 0 && last == 1) { /* act once */ }');
    g.fillStyle = '#fdf3d3'; g.fillRect(X(i), 8, cw, 214); if (i) { g.fillStyle = '#e9eff6'; g.fillRect(X(i - 1), 124, cw, 38); }
    K.text(g, 'Switch', 8, 44, { size: 13, weight: 650, color: C.text }); K.text(g, 'closed', 84, 26, { size: 11, align: 'right', color: C.text3 }); K.text(g, 'open', 84, 64, { size: 11, align: 'right', color: C.text3 });
    const pts = []; for (let k = 0; k < N; k++) { const y = now[k] ? 26 : 64; pts.push([X(k), y], [X(k) + cw, y]); }
    line(g, pts, C.line2, 3); line(g, pts.slice(0, (i + 1) * 2), C.navy, 3.4);
    K.text(g, 'now', 84, 105, { size: 14, mono: true, weight: 600, align: 'right', color: C.text }); K.text(g, 'last', 84, 143, { size: 14, mono: true, weight: 600, align: 'right', color: C.text }); K.text(g, 'edge', 84, 190, { size: 14, mono: true, weight: 600, align: 'right', color: C.text });
    let n = 0, lv = 0;
    for (let k = 0; k <= i; k++) {
      const c = X(k) + cw / 2, cur = k === i;
      for (const [v, y] of [[now[k], 105], [prev(k), 143]]) K.text(g, String(v), c, y, { size: cur ? 19 : 15, mono: true, weight: cur ? 700 : 500, align: 'center', color: cur ? C.navy : C.text2 });
      if (isE(k)) { n++; g.fillStyle = C.good; K.rr(g, X(k) + 3, 174, cw - 6, 32, 7); g.fill(); K.text(g, 'act', c, 190, { size: 13, weight: 700, align: 'center', color: '#fff' }); } else K.text(g, '·', c, 190, { size: 16, align: 'center', color: C.text3 });
      if (now[k] === (mode === 'rise' ? 1 : 0)) lv++;
    }
    line(g, [[x0, 84], [x0 + N * cw, 84]], C.line, 1); line(g, [[x0, 166], [x0 + N * cw, 166]], C.line, 1);
    K.text(g, 'Each column is one pass of loop(). A real loop makes thousands of passes per press.', x0, 238, { size: 12, color: C.text3 });
    sT.set(String(n), 'good'); sL.set(String(lv), lv > n ? 'bad' : '');
    const a = now[i], b = prev(i);
    msg.set(a === b ? `now = ${a} and last = ${b}. The reading did not change, so this pass is not an edge${a && mode === 'rise' ? ', although the switch is still held' : ''}.` : a ? `now = 1 and last = 0. The switch closed on this pass: a rising edge.` : `now = 0 and last = 1. The switch opened on this pass: a falling edge.`, isE(i) ? 'good' : '');
  }
  if (reduce) auto = false; lab(); draw();
  return { tick(dt) { if (!auto) return; acc += dt; if (acc > (isE(i) ? 1900 : 800)) step(); } };
};

// ---------------------------------------------------------------- solenoid force
A.solenoid = function (box, K) {
  const C = K.C, cv = K.canvas(620, 300), msg = K.msg(); let ext = 12.7, on = 0; const pos = { s: 12.7, l: 12.7 };
  const D = { s: { n: '¼ in plunger', max: 12.7, a: [1.27, 5.5], b: [12.7, .83], col: C.blue }, l: { n: '11 mm plunger', max: 25.4, a: [2.54, 7.8], b: [25.4, .28], col: '#c9791b' } };
  for (const k in D) { const d = D[k]; d.m = Math.log(d.a[1] / d.b[1]) / Math.log(d.a[0] / d.b[0]); d.F = x => d.b[1] * Math.pow(x / d.b[0], d.m); }
  const sS = K.stat('¼ in plunger'), sL = K.stat('11 mm plunger');
  const sl = K.slider({ label: 'Plunger extension', min: 1.5, max: 25.4, step: .1, value: ext, wide: true, fmt: v => v.toFixed(1) + ' mm', on: v => { ext = v; on = 0; pos.s = Math.min(v, 12.7); pos.l = v; draw(); } });
  box.append(cv.el, K.row(sl.el, K.hold('Hold to energize', () => { on = 1; }, () => { on = 0; })), K.stats(sS, sL), msg.el);
  function body(g, y, k) {
    const d = D[k], r = k === 's' ? 17 : 23, sc = 4.4, x = 26 + 25.4 * sc; const e = pos[k];
    g.fillStyle = '#e9ecef'; g.fillRect(x - e * sc - 4, y - r * .4, e * sc + 24, r * .8); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.5; g.strokeRect(x - e * sc - 4, y - r * .4, e * sc + 24, r * .8);
    g.fillStyle = on ? '#EAAA00' : '#aeb5bd'; K.rr(g, x, y - r, 78, r * 2, 5); g.fill(); g.stroke();
    K.text(g, d.n, 26, y - r - 13, { size: 13, weight: 650, color: d.col });
  }
  function draw() {
    const g = cv.ctx, x0 = 290, w = 312, y0 = 26, hh = 216, X = v => x0 + v / 25.4 * w, Y = f => y0 + hh - f / 9 * hh; cv.clear();
    body(g, 80, 's'); body(g, 190, 'l'); K.text(g, on ? 'Coil on' : 'Coil off', 26, 250, { size: 13, weight: 650, color: on ? C.warn : C.text3 });
    for (const f of [0, 3, 6, 9]) { line(g, [[x0, Y(f)], [x0 + w, Y(f)]], C.line, 1); K.text(g, f + ' N', x0 - 7, Y(f), { size: 12, align: 'right', color: C.text3 }); }
    for (const v of [0, 5, 10, 15, 20, 25]) K.text(g, String(v), X(v), y0 + hh + 14, { size: 12, align: 'center', color: C.text3 });
    K.text(g, 'plunger extension (mm)', x0 + w / 2, y0 + hh + 33, { size: 12.5, align: 'center' }); K.text(g, 'pull force', x0, 12, { size: 12.5 });
    for (const k in D) { const d = D[k], pts = []; for (let v = d.a[0]; v <= d.max + .01; v += .2) pts.push([X(v), Y(d.F(v))]); line(g, pts, d.col, 2.6); for (const q of [d.a, d.b]) dot(g, X(q[0]), Y(q[1]), 4, '#fff', d.col); }
    K.text(g, '¼ in', X(1.27) - 2, Y(5.5) - 12, { align: 'center', size: 12, weight: 700, color: D.s.col }); K.text(g, '11 mm', X(2.54) + 10, Y(7.8), { size: 12, weight: 700, color: D.l.col });
    const e = Math.max(pos.l, 1.27); line(g, [[X(e), y0], [X(e), y0 + hh]], C.navy, 1.5, [4, 4]);
    const f = {}; for (const k in D) { const d = D[k], v = Math.max(pos[k], d.a[0]); f[k] = d.F(v); if (!(k === 's' && ext > 12.7)) dot(g, X(Math.max(pos[k], d.a[0])), Y(f[k]), 6, d.col); }
    sS.set(ext > 12.7 ? 'beyond stroke' : f.s.toFixed(1) + ' N', ext > 12.7 ? 'warn' : ''); sL.set(f.l.toFixed(1) + ' N');
    msg.set(ext > 12.7 ? 'The ¼ in plunger has a stroke of 12.7 mm. The 11 mm plunger extends farther, but pulls with less than 1 N in this range.' : ext > 8 ? 'Both solenoids pull with less than about 1.5 N at this extension, so the larger plunger has little advantage.' : 'Below 8 mm of extension the force increases sharply, and the 11 mm plunger pulls harder.');
  }
  box.append(K.h('div', { class: 'lnote' }, 'Open circles are the datasheet values. The curves between them are estimates.'));
  draw();
  return { tick(dt) { for (const k in D) { const home = D[k].a[0], t = on ? home : Math.min(ext, D[k].max); pos[k] += Math.sign(t - pos[k]) * Math.min(Math.abs(t - pos[k]), dt * .06); } draw(); } };
};

// ---------------------------------------------------------------- valve and cylinder
A.valve = function (box, K) {
  const C = K.C, cv = K.canvas(620, 330), msg = K.msg(), call = K.call(); let on = 0, x = 0, n = 0, s = 0, vent = 0, counted = false;
  const AIR = '#2e8fd6', force = k => Math.max(0, 170 - 17 * (k - 1));
  const sN = K.stat('Strokes used'), sF = K.stat('Force, this stroke'), sX = K.stat('Force, next stroke');
  const b = K.btn('Turn DO1 on', () => { if (!on && n >= 10) return; on = 1 - on; if (on) { n++; } else vent = 700; upd(); }, 'primary');
  box.append(call.el, cv.el, K.row(b, K.btn('Refill the tank', () => { n = 0; on = 0; upd(); })), K.stats(sN, sF, sX), msg.el);
  function upd() {
    call.set(`robot.digital(1, ${on});`); b.textContent = on ? 'Turn DO1 off' : 'Turn DO1 on'; b.disabled = !on && n >= 10;
    sN.set(`${n} of 10`); sF.set(on ? force(n) + ' N' : '6 N return', on ? 'good' : ''); sX.set(n >= 10 ? '0 N' : force(n + 1) + ' N', n >= 10 ? 'bad' : '');
    msg.set(n >= 10 && !on ? 'The tank is empty. Refill it to continue.' : on ? 'Coil on: port 1 connects to port 2. Air flows from the tank and extends the rod.' : n ? 'Coil off: port 1 is blocked and the cylinder vents through port 3. The spring retracts the rod with 6 N.' : 'Coil off: port 1 is blocked, the tank holds pressure and the rod is retracted.', n >= 10 && !on ? 'warn' : '');
  }
  function draw() {
    const g = cv.ctx; cv.clear(); const left = 1 - n / 10, P = '#1a1a1a';
    const tube = (pts, live) => { line(g, pts, '#c7ccd2', 11); line(g, pts, live ? AIR : '#f3f5f7', 6); };
    tube([[176, 78], [262, 78]], left > 0 || on); tube([[362, 78], [420, 78], [420, 226], [360, 226]], on); tube([[312, 110], [312, 140]], !on && vent > 0);
    g.fillStyle = '#f3f5f7'; K.rr(g, 26, 44, 150, 68, 30); g.fill(); g.save(); K.rr(g, 26, 44, 150, 68, 30); g.clip(); g.fillStyle = 'rgba(46,143,214,.4)'; g.fillRect(26, 44 + 68 * (1 - left), 150, 68 * left); g.restore(); g.strokeStyle = P; g.lineWidth = 2; K.rr(g, 26, 44, 150, 68, 30); g.stroke();
    K.text(g, 'Tank', 101, 78, { size: 15, weight: 700, align: 'center', color: C.text });
    // valve body with its internal path
    g.fillStyle = '#fff'; K.rr(g, 262, 46, 100, 64, 6); g.fill(); g.stroke(); g.fillStyle = on ? '#EAAA00' : '#444b53'; K.rr(g, 284, 12, 56, 34, 5); g.fill(); g.stroke();
    K.text(g, 'coil', 312, 29, { size: 12, weight: 700, align: 'center', color: on ? '#1b1e23' : '#fff' });
    if (on) line(g, [[266, 78], [358, 78]], AIR, 6); else { line(g, [[358, 78], [312, 78], [312, 106]], vent > 0 ? AIR : '#c7ccd2', 6); line(g, [[278, 66], [278, 90]], C.bad, 4); }
    K.text(g, '1', 270, 98, { size: 14, weight: 700, color: C.navy }); K.text(g, '2', 346, 98, { size: 14, weight: 700, color: C.navy }); K.text(g, '3 vent', 324, 134, { size: 14, weight: 700, color: C.navy });
    K.text(g, 'Valve', 374, 40, { size: 15, weight: 700, color: C.text });
    // cylinder: the port is at the right, the rod leaves at the left
    const cx = 170, cw = 190, cy = 196, ch = 60, st = 100, pis = cx + cw - 22 - x * st;
    g.fillStyle = '#fff'; g.fillRect(cx, cy, cw, ch); g.fillStyle = 'rgba(46,143,214,.35)'; if (x > .01) g.fillRect(pis + 10, cy, cx + cw - pis - 10, ch);
    const coil = [], c0 = cx + 4, c1 = pis - 2; for (let k = 0; k <= 14; k++) coil.push([c0 + (c1 - c0) * k / 14, k % 2 ? cy + 8 : cy + ch - 8]); line(g, coil, '#8a929b', 2);
    g.fillStyle = '#aeb5bd'; g.fillRect(pis - 150, cy + ch / 2 - 6, 152, 12); g.strokeRect(pis - 150, cy + ch / 2 - 6, 152, 12); g.fillStyle = '#444b53'; g.fillRect(pis, cy + 2, 10, ch - 4);
    g.strokeStyle = P; g.strokeRect(cx, cy, cw, ch); g.fillStyle = C.navy; g.fillRect(pis - 160, cy + 8, 12, ch - 16);
    K.text(g, 'Cylinder, 50 mm stroke', cx + cw / 2, cy + ch + 18, { size: 15, weight: 700, align: 'center', color: C.text });
    if (on && x < .98) { flow(g, [[176, 78], [420, 78], [420, 226], [340, 226]], s, '#fff', 24, 2.6); }
    if (!on && vent > 0) { flow(g, [[350, 226], [420, 226], [420, 78], [312, 78], [312, 142]], s, '#fff', 24, 2.6); for (const a of [-10, 0, 10]) line(g, [[312 + a, 146], [312 + a * 1.9, 160]], AIR, 2.5); }
    // force per stroke
    const bx = 462, bw = 142, by = 58, bh = 190; K.text(g, 'Force on each stroke', bx, 22, { size: 13, weight: 650, color: C.text }); K.text(g, '170 N', bx, by - 14, { size: 12, color: C.text3 });
    for (let k = 1; k <= 10; k++) { const hh = force(k) / 170 * bh, X = bx + (k - 1) * bw / 10; g.fillStyle = k === n && on ? '#EAAA00' : k <= n ? '#c7ccd2' : C.navy; g.fillRect(X, by + bh - hh, bw / 10 - 3, hh); if (k % 5 === 0 || k === 1) K.text(g, String(k), X + 5, by + bh + 13, { size: 12, align: 'center', color: C.text3 }); }
    line(g, [[bx, by + bh], [bx + bw, by + bh]], C.text3, 1); K.text(g, 'stroke number', bx + bw / 2, by + bh + 30, { size: 12, align: 'center', color: C.text3 });
    K.text(g, 'Schematic, not to scale', 26, 316, { size: 12, color: C.text3 });
  }
  upd(); draw();
  return { tick(dt) { s += dt * .07; vent = Math.max(0, vent - dt); const v = on ? .0022 * (.35 + .65 * force(n) / 170) : .0016; x += Math.sign(on - x) * Math.min(Math.abs(on - x), dt * v); draw(); } };
};
})();
