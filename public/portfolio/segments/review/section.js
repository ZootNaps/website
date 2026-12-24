// The review of an edit. The show and everyone in it are made up.
(() => {
const root = document.getElementById('review');
const $ = k => root.querySelector(`[data-rv="${k}"]`);
const LENGTH = 1923; // seconds, 32:03
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const TICK = '<svg class="rv-tick" viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="M5 10.5l3.4 3.4L15 6.5"/></svg>';

// ---- the pictures ----
const wave = (n, seed) => `<div class="rv-wave" aria-hidden="true">${Array.from({length: n}, (_, i) => `<i style="height:${18 + 78 * Math.abs(Math.sin(i * 1.9 + seed) * Math.cos(i * .53 + seed))}%"></i>`).join('')}</div>`;
// someone in a chair, from the side, facing right. Drawn twice: the ink outline, then the colour inside it.
const BODY = '<path d="M114 206L118 254H166L170 294"/>';
const seated = who => `<g class="rv-${who}"><path class="rv-line" d="M80 188L90 274H156M94 274L86 312M150 274L158 312"/><g class="rv-edge">${BODY}</g><g class="rv-fill">${BODY}</g><circle cx="116" cy="154" r="24"/></g>`;
const camera = kind => `<g class="rv-cam ${kind}"><path class="rv-line" d="M280 250L264 312M280 250V312M280 250L296 312"/><path class="rv-box" d="M262 214H304V250H262V240L244 250V214L262 224Z"/></g>`;
const onAir = (who, name) => `<g class="rv-air rv-${who}"><rect class="rv-paper" x="205" y="22" width="230" height="124" rx="8"/><path class="rv-bust" d="M222 145C222 116 236 102 262 102S302 116 302 145Z"/><circle cx="262" cy="74" r="22"/><text x="318" y="97" class="rv-name">${name}</text></g>`;
const BARS = [14, 26, 36, 20, 32, 40, 24, 34, 16].map((h, i) => `<i style="height:${h * 2.5}%;animation-delay:${-i * .17}s"></i>`).join('');
const STUDIO = `<svg viewBox="0 0 640 360" role="img" aria-label="Two chairs facing each other. Dana is talking, and the picture on screen shows the host.">
  <path class="rv-line" d="M40 312H600"/>
  ${seated('host')}<g transform="matrix(-1 0 0 1 640 0)">${seated('dana')}</g>
  <path class="rv-cable rv-was" d="M284 214V182H320V146"/><path class="rv-cable rv-now" d="M356 214V182H320V146"/>
  ${camera('rv-was')}<g transform="matrix(-1 0 0 1 640 0)">${camera('rv-now')}</g>
  ${onAir('host', 'Host')}${onAir('dana', 'Dana')}<rect class="rv-frame" x="205" y="22" width="230" height="124" rx="8"/>
  <text x="190" y="52" text-anchor="end">On screen</text><text x="524" y="80" text-anchor="middle">Talking</text>
  <text x="128" y="344" text-anchor="middle" class="rv-who">Host</text><text x="512" y="344" text-anchor="middle" class="rv-who">Dana</text>
</svg><span class="rv-bars" aria-hidden="true">${BARS}</span>`;

// ---- what Claude found: what is wrong, the note it suggests, and the picture ----
const FINDS = [
  {at: 72, tag: 'Mistake', title: 'Name misspelled', why: 'It should say Whitfield.', note: 'Fix the spelling: Whitfield', kind: 'rv-card',
    scene: '<div class="rv-plate"><p class="rv-big">Dana Whitf<span class="rv-bad"><i>e</i><i>i</i></span>ld</p><p>Sleep scientist</p></div>',
    mend: s => { const [a, b] = s.querySelectorAll('.rv-bad i'), w = [a.offsetWidth, b.offsetWidth]; a.style.transform = `translateX(${w[1]}px)`; b.style.transform = `translateX(${-w[0]}px)`; }},
  {at: 580, tag: 'Mistake', title: 'Wrong camera', why: 'The person speaking isn’t on screen.', note: 'Switch to Dana’s camera', kind: 'rv-studio', scene: STUDIO},
  {at: 965, tag: 'Cut', title: 'False start', why: 'She looks for the sentence, then starts again.', note: 'Cut to the clean start', kind: 'rv-words',
    scene: '<p class="rv-by">Dana</p><div class="rv-cut"><p><s>So the thing is, if you, I mean, when you look at, okay, let me start over.</s></p></div><p>The first thing I ask people is when they go to bed.</p>'},
  {at: 1471, tag: 'Cut', title: 'Long pause', why: '4 seconds. Dramatic, or too long?', note: 'Cut the pause', kind: 'rv-pause',
    scene: '<p>Do you sleep eight hours?</p><p>4 seconds</p><p>No.<br>Never.</p>' + wave(26, .4) + '<div class="rv-wave rv-gap"></div>' + wave(20, 2.2)},
];
const LETTERS = 'ABCD';

// ---- the timeline and the list ----
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const loud = Array.from({length: 400}, (_, i) => .18 + .82 * rnd() * (.55 + .45 * Math.sin(i * .21) * Math.sin(i * .037 + 1)));
const badge = i => `<span class="rv-badge"><span>${LETTERS[i]}</span>${TICK}</span>`;
$('track').innerHTML = '<div class="rv-rail"><svg class="rv-strip"></svg><span class="rv-head"></span>'
  + FINDS.map((f, i) => `<span class="rv-mark" data-i="${i}" style="left:${f.at / LENGTH * 100}%">${badge(i)}<time>${clock(f.at)}</time></span>`).join('')
  + `<time class="rv-end">${clock(LENGTH)}</time></div>`;
$('list').innerHTML = FINDS.map((f, i) => `<li><button type="button" class="rv-row" data-i="${i}">${badge(i)}<span class="rv-what"><b>${f.title}</b><time>${clock(f.at)}</time></span><span class="rv-state"></span></button></li>`).join('');
const strip = root.querySelector('.rv-strip'), head = root.querySelector('.rv-head');
const marks = [...root.querySelectorAll('.rv-mark')], rows = [...root.querySelectorAll('.rv-row')], jobs = [...$('jobs').children];
jobs.forEach(j => j.insertAdjacentHTML('afterbegin', TICK));
const JOB_ENDS = [.45, .75, 1]; // all three start together, each ends in its own time

let calls = {}; // finding number: sent or not
let fixed = []; // the sent notes Claude has checked in version 2
let checked = 0; // how much of the episode Claude has been through, 0 to 1
let at = -1, mode = 'wait', halt = () => {}, doneAt = 0;
let mine = false; // they have pressed something
const sent = () => [...FINDS.keys()].filter(i => calls[i]);

function drawStrip() {
  const W = strip.clientWidth, gap = 1473 / LENGTH * W;
  let d = '';
  for (let i = 0, x = 1; x < W; x += 4, i++) { const h = Math.abs(x - gap) < 5 ? 1 : 28 * loud[i % 400]; d += `M${x} ${15 - h / 2}v${h}`; }
  strip.innerHTML = `<defs><clipPath id="review-clip"><rect height="30" width="${checked * W}"/></clipPath></defs><path d="${d}" stroke="#cfcbc1"/><path d="${d}" stroke="#171613" clip-path="url(#review-clip)"/>`;
}
const playhead = p => { head.style.left = p * 100 + '%'; };
function progress(p) {
  playhead(p); checked = p;
  strip.querySelector('clipPath rect').setAttribute('width', p * strip.clientWidth);
  jobs.forEach((j, i) => { const q = Math.min(1, p / JOB_ENDS[i]); j.style.setProperty('--p', q); j.classList.toggle('ok', q === 1); });
  FINDS.forEach((f, i) => [marks[i], rows[i]].forEach(d => d.classList.toggle('lost', p * LENGTH < f.at)));
}

// ---- the words, the buttons, the states ----
function say(title, why = '', f) {
  $('title').textContent = title; $('why').textContent = why;
  $('meta').hidden = !f;
  if (f) { $('time').textContent = clock(f.at); $('tag').textContent = f.tag; $('note').textContent = f.note; }
  $('notebox').hidden = !f || mode !== 'find';
}
function show(html, kind = '') { $('stage').innerHTML = `<div class="rv-scene ${kind}">${html}</div>`; }
// which buttons are on, handing the keyboard on so it is never lost
function buttons(...on) {
  const was = document.activeElement, held = was === $('say') || $('act').contains(was);
  $('act').classList.remove('busy');
  $('turn').hidden = true; $('yes').classList.remove('nudge');
  for (const k of ['yes', 'no', 'go']) { $(k).hidden = !on.includes(k); $(k).classList.remove('picked'); busy($(k), false); }
  if (held && (was.hidden || was === $('say'))) (on.length ? $(on[0]) : $('say')).focus({preventScroll: true});
}
function states() {
  const open = ['find', 'pick', 'done'].includes(mode);
  FINDS.forEach((f, i) => {
    const now = at === i, word = !(i in calls) ? '' : !calls[i] ? 'Skipped' : fixed.includes(i) ? 'Done' : 'Sent';
    [marks[i], rows[i]].forEach(d => {
      d.classList.toggle('on', now); d.classList.toggle('yes', word === 'Sent'); d.classList.toggle('no', word === 'Skipped'); d.classList.toggle('ok', word === 'Done');
    });
    rows[i].querySelector('.rv-state').textContent = word;
    rows[i].setAttribute('aria-current', now);
    busy(rows[i], !open);
  });
  $('win').classList.toggle('live', open);
}

// ---- playing it ----
function scan() {
  halt();
  calls = {}; fixed = []; mode = 'scan'; at = -1;
  head.classList.remove('glide');
  $('ver').textContent = 'Version 1'; $('ver').classList.remove('two');
  $('status').textContent = '';
  if (calm) { progress(1); return find(0); }
  progress(0); states(); buttons();
  say('Version 1 is in', 'Claude is checking it.');
  show(`<b>0:00</b> <span>checked, of ${clock(LENGTH)}</span>`, 'rv-count');
  const now = $('stage').querySelector('b');
  halt = ticking(root, t => {
    const p = Math.min(1, t / 1900);
    progress(p); now.textContent = clock(p * LENGTH);
    if (p < 1) return false;
    halt = later(root, 500, () => find(0));
    return true;
  });
}

function find(i) {
  halt();
  at = i; mode = 'find'; shown(root);
  const f = FINDS[i];
  show(f.scene, f.kind);
  if (!calm) head.classList.add('glide');
  playhead(f.at / LENGTH);
  say(f.title, f.why, f);
  buttons('yes', 'no'); states();
  $('turn').hidden = false; if (!mine) $('yes').classList.add('nudge');
}

function decide(ok) {
  if (mode !== 'find') return;
 
  calls[at] = ok; mode = 'pick'; states();
  $('act').classList.add('busy'); $(ok ? 'yes' : 'no').classList.add('picked');
  ['yes', 'no'].forEach(k => busy($(k), true));
  $('status').textContent = ok ? `Sent: ${FINDS[at].note}` : 'Skipped';
  halt = later(root, 650, () => {
    const next = FINDS.findIndex((_, i) => !(i in calls));
    if (next < 0) mend(); else find(next);
  });
}

// version 2: each change is made in the picture, then Claude ticks it off
function mend() {
  const todo = sent();
  if (!todo.length || calm) { fixed = todo; return done(); }
  mode = 'mend'; at = -1;
  buttons(); states();
  say('The editors make the changes', 'Claude checks each one.');
  const steps = todo.flatMap(i => {
    const f = FINDS[i];
    return [
      [i === todo[0] ? 0 : 450, () => { at = i; states(); show(f.scene + '<p class="rv-new">Version 2</p>', f.kind); playhead(f.at / LENGTH); $('ver').textContent = 'Version 2'; $('ver').classList.add('two'); }],
      [550, () => mended(i)],
      [800, () => { fixed.push(i); states(); $('status').textContent = `${f.title}: done`; }],
    ];
  });
  (function next() { const s = steps.shift(); halt = later(root, s ? s[0] : 900, () => { if (!s) return done(); s[1](); next(); }); })();
}
function mended(i) { const s = $('stage').firstChild; s.classList.add('fixed'); FINDS[i].mend?.(s); s.querySelector('svg[role]')?.setAttribute('aria-label', 'Dana is talking, and the picture on screen shows Dana.'); }

function done() {
  const n = sent().length;
  mode = 'done'; at = -1; doneAt = performance.now();
  $('ver').textContent = n ? 'Version 2' : 'Version 1'; $('ver').classList.toggle('two', n > 0);
  if (n) {
    show(`<b>${n} of ${n}</b> <span>${n === 1 ? 'change' : 'changes'} made and checked</span>`, 'rv-count');
    say(n === 1 ? 'Your change is in' : 'All the changes are in', 'Ready for your final review.');
  } else {
    show('<b>0</b> <span>changes sent back</span>', 'rv-count');
    say('Nothing to change', 'Version 1 is ready for your final review.');
  }
  playhead(1);
  buttons('go'); states();
}
// afterwards, a row shows how that moment ended up
function look(i) {
  const f = FINDS[i];
  at = i; states(); playhead(f.at / LENGTH);
  show(f.scene + (calls[i] ? '<p class="rv-new">Version 2</p>' : ''), f.kind + ' still');
  if (calls[i]) mended(i);
  say(f.title, calls[i] ? 'Done. Claude checked it.' : 'You skipped this one, so it stays as it was.', f);
}

const press = () => { mine = true; $('win').classList.add('used'); };
$('yes').onclick = () => { press(); decide(true); };
$('no').onclick = () => { press(); decide(false); };
// a fast click meant for the last question must not start it all over
$('go').onclick = () => { if (mode === 'done' && performance.now() - doneAt > 600) { press(); scan(); } };
$('win').addEventListener('click', e => {
  const pick = e.target.closest('.rv-row,.rv-mark');
  if (!pick || !['find', 'done'].includes(mode)) return;
  press();
  (mode === 'done' ? look : find)(+pick.dataset.i);
});
new ResizeObserver(drawStrip).observe(strip);
drawStrip(); progress(0); states();
show(`<b>0:00</b> <span>checked, of ${clock(LENGTH)}</span>`, 'rv-count'); $('meta').hidden = true;
whenOnStage(root, $('stage'), scan);
})();
