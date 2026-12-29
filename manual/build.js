// Builds manual/index.html, one self-contained page.
//   node manual/build.js [folder that holds the me2110-logic-sandbox and me2110-tasks checkouts]
// The board drawing, wiring figures, function reference and demos come from those two repos, so each is
// drawn once. This repo keeps only the manual's own text, photos and animations, in manual/src.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const W = require('./src/wording.js');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..')), S = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8').replace(/\r\n?/g, '\n');
const sb = path.join(root, 'me2110-logic-sandbox'), tk = path.join(root, 'me2110-tasks'), R = (d, f) => fs.readFileSync(path.join(d, f), 'utf8').replace(/\r\n?/g, '\n');
const need = (v, what) => { if (!v) throw new Error('build: could not find ' + what + '. The source repo changed, so update manual/build.js.'); return v; };

// a block that starts at a line and ends at the next line with the same indentation and a closing brace
function block(src, start, end) { const i = src.indexOf(start); need(i >= 0, start); const j = src.indexOf(end, i); need(j >= 0, 'the end of ' + start); return src.slice(i, j + end.length); }
const tr = R(tk, 'src/trainer.js');
const trainer = `const h = window.SandboxLearn.kit.h;
${block(tr, '  function steadyCap(', '\n  }')}
${block(tr, '  function armOn(', '\n  }')}
${need(tr.match(/^  const wallSvg = .*$/m), 'wallSvg')[0]}
${need(tr.match(/^  const burst = .*$/m), 'burst')[0]}
window.ManualTrainer = {
${['debanim', 'failanim', 'bumpanim'].map(k => block(tr, `\n    ${k}() {`, '\n    },')).join('\n')}
};`;
const app = R(sb, 'src/app.js');
const highlight = `const escH = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
${highlightDeps(app)}
${block(app, '  function highlight(', '\n  }')}
window.ManualHighlight = highlight;`;
// constants the highlighter reads, declared just above it
function highlightDeps(s) { const i = s.indexOf('  function highlight('), head = s.slice(0, i), out = []; for (const m of head.matchAll(/^  const ([A-Z][A-Z_]+) = new Set\([\s\S]*?\);$/gm)) out.push(m[0]); return out.join('\n'); }

// only the shared component styles, not the sandbox's page layout
const tpl = R(sb, 'src/template.html'), css = tpl.slice(tpl.indexOf('<style>') + 7, tpl.indexOf('</style>'));
const want = /^\s*(pre\.lcode|table\.lparams|td\.lpt|\.(pcb|mount|silk|term|termhole|screw|pinlbl|conn|connsub|chip|chiplbl|teensy|tpin|usb|switch|switchon|led|ledlbl|virtual|vmotor|vtxt|vlbl|vpill|vmos|vin|vval|cstate|btn|ldemo|ldemowrap|ldemohead|ldemohint|lcv|lrow|lsl|lsl-l|lsv|ltog|lsegw|lseg|lstats|lstat|lcall|lmsg|lnote|lgrid2|lsplit|lsplit2|lmini|lcodewrap|lcodebar|lbox)(?![\w-]))/;
const shared = css.split('\n').filter(l => want.test(l) && /\}\s*$/.test(l) || /^@keyframes spin/.test(l)).filter(l => !/^\.chip \{ (?!fill)/.test(l)).join('\n').replace(/^\.(chip|chiplbl|switch)\b/gm, 'svg .$1');
const tcss = R(tk, 'src/trainer.css').split('\n').filter(l => /^(svg\.tfig|\.(vzh|vzsvg|wlwave|dbctl|tqbtn|steadycap|obbody)\b)/.test(l) && /\}\s*$/.test(l)).join('\n');

const images = {}; for (const f of fs.readdirSync(path.join(__dirname, 'src/img'))) { const b = fs.readFileSync(path.join(__dirname, 'src/img', f)); let w, hh;
  if (f.endsWith('.png')) { w = b.readUInt32BE(16); hh = b.readUInt32BE(20); } else { let i = 2; while (i < b.length) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xC0 && m <= 0xC2) { hh = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; } i += 2 + n; } }
  images[f] = { w, h: hh, src: `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,` + b.toString('base64') }; }
const content = S('content-1.html') + S('content-2.html'), used = new Set([...content.matchAll(/ s="([^"]+)"/g)].map(m => m[1]));
for (const f in images) if (!used.has(f)) delete images[f]; for (const f of used) need(images[f], 'image ' + f);
// Reword text from the other repos to the ME2110 language guide. Every row must still match its source.
const reword = (s, rows) => { for (const [a, b] of rows) { need(s.includes(a), 'the text "' + a + '" (manual/src/wording.js)'); s = s.split(a).join(b); } return s; };
// ME2110 uses a 15 ms debounce window. Some examples in the sandbox still say 10.
const swap = (s, a, b) => { need(s.includes(a), a); return s.split(a).join(b); };
const d15 = f => swap(R(sb, f), 'debounceInputs(10)', 'debounceInputs(15)');
const both = W.concepts.slice(0, 5), titles = s => both.reduce((t, [a, b]) => t.split(a).join(b), s);
const lib = titles(reword(swap(d15('src/learn_lib.js'), 'must hold steady 10 ms to count', 'must hold steady 15 ms to count'), W.library));
const con = reword(swap(swap(d15('src/learn_concepts.js'), "label: 'Debounce 10 ms'", "label: 'Debounce 15 ms'"), 'db = K.debouncer(10), N = 1500', 'db = K.debouncer(15), N = 1500'), W.concepts);
// Tubing colors in every pneumatic figure: 6 mm blue, 4 mm black. me2110-tasks PR 21 makes the same change at the source. Drop this once it is merged.
let figs = R(tk, 'src/trainer_figs.js').replace(/'#7dbb52'/g, "'#23282e'").replace(/'#e08a2e'/g, "'#2e8fd6'");
// Route these wires clear of the terminal labels, which otherwise hide the bends and make a wire appear to land on the next terminal.
for (const [a, b] of [
  ["x: 700, y: 120, label: 'Valve 1'", "x: 700, y: 131, label: 'Valve 1'"], ["x: 700, y: 190, label: 'Valve 2'", "x: 700, y: 200, label: 'Valve 2'"],
  ["'#6.DO2+', 'pwr', 2], ['-', '#6.DO2-', 'gnd', 1]", "'#6.DO2+', 'pwr', 6], ['-', '#6.DO2-', 'gnd', 5]"],
  ["'#7.ENCA', '#7.GND', 'c', [5, 1]", "'#7.ENCA', '#7.GND', 'c', [5, 8]"], ["'#7.ENCB', '#7.GND', 'b', [3, 1]", "'#7.ENCB', '#7.GND', 'b', [4, 8]"],
  ["'#11.GND', 'c', [4, 1]", "'#11.GND', 'c', [5, 8]"], ["'#11.GND', 'b', [3, 1]", "'#11.GND', 'b', [6, 8]"],
]) figs = swap(figs, a, b);
need(figs.includes("'#23282e'") && figs.includes("'#2e8fd6'"), 'the tubing colors');
// Tap-for-definition terms. The Definitions table in the style guide is the only copy.
const guide = fs.readFileSync(path.join(__dirname, 'style/ME2110_Language_and_Style_Guide.md'), 'utf8').replace(/\r\n?/g, '\n');
const terms = need(guide.match(/\n## Definitions\n([\s\S]*?)\n## /), 'the Definitions table')[1].split('\n').filter(l => /^\| /.test(l)).slice(1).map(l => l.split('|').slice(1, -1).map(x => x.trim()))
  .map(([t, also, d, ch]) => { need(t && d && content.includes(`<section id="${ch}"`), 'the chapter "' + ch + '" for the term ' + t); return { t, m: [t, ...also.split(',').map(x => x.trim()).filter(Boolean)], d, ch }; });
const js = [R(sb, 'src/board.js'), figs, R(sb, 'src/learn.js'), lib, con, highlight, reword(trainer, W.trainer), reword(R(sb, 'src/pneumatics3d.js'), W.pneumatics), `window.ManualImages = ${JSON.stringify(images)}; window.ManualTerms = ${JSON.stringify(terms)};`, S('anims.js'), S('app.js')].map(s => '(function(){\n' + s.replace(/<\/script/gi, '<\\/script') + '\n})();').join('\n');
const rev = d => { try { return execSync('git rev-parse --short HEAD', { cwd: d }).toString().trim(); } catch (_) { return 'unknown'; } };
const html = S('page.html').replace('<!--STAMP-->', () => `<!-- me2110-logic-sandbox ${rev(sb)}, me2110-tasks ${rev(tk)} -->`).replace('/*CSS*/', () => shared + '\n' + tcss + '\n' + S('manual.css')).replace('<!--CONTENT-->', () => content).replace('/*SCRIPTS*/', () => js);
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('manual/index.html', Math.round(html.length / 1024), 'KB');
