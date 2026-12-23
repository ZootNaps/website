// The edit review sample. The show and everyone in it are made up.
{
const root = document.getElementById('review');
const $ = k => root.querySelector(`[data-rv="${k}"]`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const LENGTH = 1923; // seconds, 32:03
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const TICK = '<path pathLength="1" d="M5.5 10.5l3 3 6-7"/>';

// ---- the pictures ----
const bars = `<span class="rv-bars" aria-hidden="true">${'<i></i>'.repeat(21)}</span>`;
// two cameras: the one on screen fills the frame, the other sits in the corner
const cams = (on, talks = on, kind = 'solo') => `<div class="rv-cams ${kind}" data-on="${on}" data-talks="${talks}"><p class="rv-cam rv-host"><b>Host</b>${bars}</p><p class="rv-cam rv-dana"><b>Dana</b>${bars}</p></div>`;
const look = (who, talks = who) => Object.assign($('stage').querySelector('.rv-cams').dataset, {on: who, talks});
const name = '<div class="rv-plate"><p class="rv-big">Dana Whitf<span class="rv-swap"><i>e</i><i>i</i></span>ld</p><p>Housing economist</p></div>';
const wave = (n, seed) => `<div class="rv-wave" aria-hidden="true">${Array.from({length: n}, (_, i) => `<i style="height:${18 + 78 * Math.abs(Math.sin(i * 1.9 + seed) * Math.cos(i * .53 + seed))}%"></i>`).join('')}</div>`;

// ---- what Claude found ----
const FINDS = [
  {at: 72, title: 'The name is misspelled', fix: 'Fix the name', done: 'Fixed', kind: 'rv-card rv-dana',
    scene: () => name,
    mend: s => { const [a, b] = s.querySelectorAll('.rv-swap i'), w = [a.offsetWidth, b.offsetWidth]; a.style.transform = `translateX(${w[1]}px)`; b.style.transform = `translateX(${-w[0]}px)`; }},
  {at: 580, title: 'The camera is on the wrong person', fix: 'Switch the camera', done: 'Fixed',
    scene: () => cams('host', 'dana', 'wrong'),
    mend: () => look('dana')},
  {at: 965, title: 'Same point twice', fix: 'Cut the repeat', saves: 3, done: 'Cut', kind: 'rv-words',
    scene: () => '<div><p>There’s less competition.</p></div><div class="rv-cut"><p><mark>So, like I said, less competition.</mark></p></div>'},
  {at: 1471, title: 'Cut this pause?', why: 'Or is it the best moment?', fix: 'Cut the pause', saves: 4, done: 'Cut', kind: 'rv-pause',
    scene: () => '<p>Would you buy a house today?</p><p>4 seconds</p><p>No. I wouldn’t.</p>' + wave(26, .4) + '<div class="rv-wave rv-gap"></div>' + wave(20, 2.2)},
];
// the finished episode, watched from the start: milliseconds on screen, time in the episode, the picture
const film = () => [
  [1700, 72, 'rv-card rv-dana', name],
  [1700, 1466, 'rv-card', '<p class="rv-big">Would you buy a house today?</p><p>Host</p>'],
  ...calls[3] ? [] : [[2000, 1473, 'rv-card rv-quiet', '<p class="rv-big">Would you buy a house today?</p><p>Host</p>']],
  [1700, 1478, 'rv-card rv-dana', '<p class="rv-big">No. I wouldn’t.</p><p>Dana</p>'],
];
const COUNT = ['No', 'One', 'Two', 'Three', 'Four'];

// ---- the timeline: who is on camera, how loud it is, what is said ----
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// the camera changes, starting on the host. The shot ending at 591 runs 11 seconds too long.
const CUTS = [28, 185, 225, 330, 372, 540, 591, 735, 780, 905, 935, 1075, 1140, 1255, 1290, 1420, 1475, 1560, 1610, 1745, 1800, 1895, LENGTH];
const shots = () => CUTS.map((n, i) => ({t: i ? (i === 7 && calls[1] ? 580 : CUTS[i - 1]) : 0, n: i === 6 && calls[1] ? 580 : n, who: i % 2 ? 'dana' : 'host'}));
const loud = Array.from({length: 400}, (_, i) => .18 + .82 * rnd() * (.55 + .45 * Math.sin(i * .21) * Math.sin(i * .037 + 1)));
const words = Array.from({length: 300}, () => 4 + rnd() * 15);
const track = $('track');
track.innerHTML = '<svg class="rv-strip" aria-hidden="true"></svg><span class="rv-head"></span>'
  + FINDS.map((f, i) => `<button type="button" class="rv-dot lost" style="left:${f.at / LENGTH * 100}%" disabled><svg viewBox="0 0 20 20" aria-hidden="true">${TICK}<path class="rv-hold" d="M7.8 6.5v7M12.2 6.5v7"/></svg></button><time class="rv-at lost" aria-hidden="true" style="left:${f.at / LENGTH * 100}%">${clock(f.at)}</time>`).join('')
  + `<time class="rv-end">${clock(LENGTH)}</time>`;
const strip = track.querySelector('.rv-strip'), head = track.querySelector('.rv-head'), end = track.querySelector('.rv-end');
const dots = [...track.querySelectorAll('.rv-dot')], ats = [...track.querySelectorAll('.rv-at')];
let calls = {}; // finding number: accepted or not
let checked = 0; // how much of the episode Claude has been through, 0 to 1

function drawStrip() {
  const W = strip.clientWidth, x = t => t / LENGTH * W;
  const video = fill => shots().map(s => `<rect x="${x(s.t) + 1}" y="9" width="${Math.max(1, x(s.n) - x(s.t) - 2)}" height="15" rx="2" fill="${s.who === 'dana' ? fill : '#fff'}"/>`).join('');
  let audio = '', text = '';
  for (let i = 0, p = 1; p < W; p += 4, i++) { const h = Math.abs(p - x(1473)) < 5 ? 1 : 24 * loud[i % 400]; audio += `M${p} ${51 - h / 2}v${h}`; }
  for (let i = 0, p = 0; p < W - 3; i++) { const w = Math.min(words[i % 300], W - p); text += `M${p} 85h${w}`; p += w + 4; }
  const art = (fill, edge) => `<g stroke="${edge}" stroke-width="1.5" fill="none">${video(fill)}<path d="${audio}"/><path d="${text}" stroke-width="2"/></g>`;
  strip.innerHTML = `<defs><clipPath id="review-clip"><rect y="-9" height="130" width="${checked * W}"/></clipPath></defs>${art('#f6f4ee', '#dcd9d1')}<g clip-path="url(#review-clip)">${art('#ffd43b', '#171613')}</g>`;
}
function playhead(p, ink) {
  head.style.left = p * 100 + '%';
  if (ink) { checked = p; strip.querySelector('clipPath rect').setAttribute('width', p * strip.clientWidth); }
}

// ---- playing it ----
let at = 0, mode = 'wait', frame, timer, keep = false;
function sweep(ms, tick, then) {
  if (calm) { tick(1); then(); return; }
  const t0 = performance.now();
  (function step() { const t = Math.min(1, Math.max(0, (performance.now() - t0) / ms)); tick(t); if (t < 1) frame = requestAnimationFrame(step); else then(); })();
}
function say(title, why = '') { $('title').textContent = title; $('why').textContent = why; }
function show(html, kind = '') {
  $('stage').innerHTML = `<div class="rv-scene ${kind}">${html}</div>`;
  return $('stage').firstChild;
}
// which buttons are on, keeping the keyboard where it was
function buttons(...on) {
  const was = document.activeElement, held = keep || $('act').contains(was);
  $('act').classList.remove('busy');
  for (const k of ['yes', 'no', 'go']) { $(k).hidden = !on.includes(k); $(k).classList.remove('picked'); }
  $('go').classList.toggle('alt', mode === 'done');
  keep = held && !on.length;
  if (held && on.length && (!$('act').contains(was) || was.hidden)) $(on[0]).focus({preventScroll: true});
}
function marks() {
  dots.forEach((d, i) => {
    d.classList.toggle('yes', calls[i] === true); d.classList.toggle('no', calls[i] === false);
    d.setAttribute('aria-current', mode === 'find' && i === at);
    d.setAttribute('aria-label', `${clock(FINDS[i].at)}, ${FINDS[i].title}${i in calls ? calls[i] ? ', to fix' : ', left as it is' : ''}`);
    d.disabled = mode === 'scan' || mode === 'sent';
  });
  drawStrip();
}
function mend(scene, f) { scene.classList.add('fixed'); f.mend?.(scene); }
function firstCut() { dots.forEach(d => d.classList.remove('back', 'kept')); end.textContent = clock(LENGTH); }
const accepted = () => FINDS.filter((_, i) => calls[i]);

function scan() {
  clearTimeout(timer);
  calls = {}; at = 0; mode = 'scan';
  firstCut(); [...dots, ...ats].forEach(d => d.classList.add('lost'));
  head.classList.remove('glide'); marks(); buttons();
  say('Checking all 32 minutes');
  show(cams('host') + '<time class="rv-clock">0:00</time>');
  const now = $('stage').querySelector('.rv-clock');
  const reel = shots();
  sweep(3400, p => {
    const t = p * LENGTH; playhead(p, true);
    look(reel.find(s => t <= s.n).who); now.textContent = clock(t);
    FINDS.forEach((f, i) => { if (t >= f.at) { dots[i].classList.remove('lost'); ats[i].classList.remove('lost'); } });
  }, () => { timer = setTimeout(() => find(0), calm ? 0 : 450); });
}

function find(i) {
  clearTimeout(timer);
  at = i; mode = 'find'; firstCut();
  const f = FINDS[i], scene = show(f.scene(), f.kind);
  head.classList.add('glide'); playhead(f.at / LENGTH);
  say(f.title, f.why);
  buttons('yes', 'no'); marks();
  if (calls[i]) mend(scene, f);
}

function decide(ok) {
  if (mode !== 'find') return;
  const f = FINDS[at];
  calls[at] = ok; mode = 'pick'; marks();
  $('act').classList.add('busy'); $(ok ? 'yes' : 'no').classList.add('picked');
  say(ok ? f.done : 'It stays');
  if (ok) mend($('stage').firstChild, f);
  else if ($('stage').firstChild.classList.contains('fixed')) show(f.scene(), f.kind);
  timer = setTimeout(() => {
    const next = FINDS.findIndex((_, i) => !(i in calls));
    if (next < 0) list(); else find(next);
  }, 1500);
}

function list() {
  const yes = accepted();
  if (!yes.length) return done();
  mode = 'list';
  show(`<ul>${yes.map(f => `<li><svg class="rv-tick" viewBox="0 0 20 20" aria-hidden="true">${TICK}</svg>${f.fix}<time>${clock(f.at)}</time></li>`).join('')}</ul>`, 'rv-list');
  say(`${COUNT[yes.length]} fix${yes.length > 1 ? 'es' : ''}, ready to send`, 'Nothing goes out until I say so.');
  $('go').textContent = 'Send to contractors'; buttons('go'); marks();
}

function send() {
  mode = 'sent'; marks(); buttons();
  const yes = accepted();
  say(yes.length > 1 ? 'The fixes come back done' : 'The fix comes back done');
  const rows = [...$('stage').querySelectorAll('li')];
  head.classList.remove('glide');
  sweep(2600, p => {
    playhead(p, true);
    yes.forEach((f, k) => { if (p * LENGTH >= f.at) { rows[k].classList.add('back'); dots[FINDS.indexOf(f)].classList.add('back'); } });
  }, () => { timer = setTimeout(done, calm ? 1500 : 800); });
}

function done() {
  mode = 'done';
  const saved = accepted().reduce((s, f) => s + (f.saves || 0), 0);
  end.textContent = clock(LENGTH - saved);
  say('Now I watch it like a viewer');
  $('go').textContent = 'Start over'; buttons(); marks();
  head.classList.add('glide');
  const reel = film();
  (function play(i) {
    const [ms, t, kind, html] = reel[i], scene = show(html, kind);
    playhead(t / LENGTH);
    if (!i && calls[0]) mend(scene, FINDS[0]);
    timer = setTimeout(() => {
      if (reel[i + 1]) return play(i + 1);
      say(calls[3] ? 'Next time, Claude remembers my calls' : 'Next time, Claude knows I like a pause');
      if (!calls[3]) { playhead(FINDS[3].at / LENGTH); dots[3].classList.add('kept'); }
      buttons('go');
    }, calm ? 0 : ms);
  })(calm ? reel.length - 1 : 0);
}

$('yes').onclick = () => decide(true);
$('no').onclick = () => decide(false);
$('go').onclick = () => { if (mode === 'list') send(); else if (mode === 'done') scan(); };
dots.forEach((d, i) => { d.onclick = () => find(i); });
drawStrip();
new ResizeObserver(drawStrip).observe(track);
show(cams('host') + '<time class="rv-clock">0:00</time>');
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); scan(); } }, {threshold: .5}).observe($('stage'));
}
