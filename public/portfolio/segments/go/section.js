// "Stop recording, say go": one press, then four jobs finish in order and stay on screen. The episode is made up.
(() => {
const root = document.querySelector('#go .in'), $ = s => root.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const btn = $('.g-btn'), label = $('.g-btn span'), now = $('.g-now'), marks = $$('.g-marks li'), said = $('.g-said'), jobs = $$('.g-job');
const LENGTH = 47 * 60 + 12, MARKS = [130, 1040, 2045]; // seconds, matching the times in the page
let timers = [], frame = 0, state = 'idle';
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
const on = el => el.classList.add('g-on');
const hit = el => el.classList.add('g-hit');
const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(frame); };

// The recording
{
  const N = 170, H = 88;
  const bars = Array.from({length: N}, (_, i) => {
    const talk = Math.abs(Math.sin(i * .19) * Math.sin(i * .053 + 1)), h = 2 + 40 * (.18 + .82 * talk) * (.45 + .55 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1));
    return `<path class="${i % 2 ? 'g-odd' : ''}" vector-effect="non-scaling-stroke" d="M${i * 5 + 2.5} ${H / 2 - h}V${H / 2 + h}"/>`;
  }).join('');
  const svg = `<svg viewBox="0 0 ${N * 5} ${H}" preserveAspectRatio="none">${bars}</svg>`;
  $('.g-wave').innerHTML = svg + svg;
}
// The pile: where each paper lies before Go, in pixels from the middle of the results, and its tilt
const papers = [...$$('.g-files li'), ...$$('.g-notes li'), $('.g-msg'), $('.g-tasks')];
const LIE = [[-472, -88, -12], [-478, 84, 9], [-104, 124, 11], [134, 112, -9], [506, -88, 10], [-222, -80, -4], [-392, -8, -8], [-262, 76, 6], [222, -34, -5], [408, 48, 6]];
const LAID = [.12, .27, .5, .62, .86, MARKS[0] / LENGTH, MARKS[1] / LENGTH, MARKS[2] / LENGTH, .93, .98]; // when each one lands, as a share of the recording
papers.forEach(p => p.classList.add('g-mv'));
function playhead(p) {
  const s = Math.round(p * LENGTH), two = n => String(n).padStart(2, '0');
  $('.g-wave').style.setProperty('--p', p * 100 + '%');
  $('.g-clock time').textContent = `${two(Math.floor(s / 60))}:${two(s % 60)}`;
  marks.forEach((m, i) => s >= MARKS[i] && on(m)); if (s >= MARKS[1]) on(said);
  papers.forEach((el, i) => p >= LAID[i] && el.classList.add('g-lain'));
  $('.g-clock').classList.toggle('g-hot', p < 1); root.classList.toggle('g-wait', p < 1);
  $('.g-word').textContent = p < 1 ? 'Recording' : 'Recorded';
}
function record() {
  if (calm.matches) return playhead(1);
  const t0 = performance.now();
  (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / 3600)); playhead(p); if (p < 1) frame = requestAnimationFrame(f); })(t0);
}

function lay() {
  const mid = el => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
  const [cx, cy] = mid($('.g-jobs'));
  const put = (el, dx, dy, tilt) => { const [x, y] = mid(el); [['--tx', cx + dx - x + 'px'], ['--ty', cy + dy - y + 'px'], ['--tr', tilt + 'deg']].forEach(v => el.style.setProperty(...v)); };
  papers.forEach((p, i) => put(p, ...LIE[i])); put(btn, 0, 0, 0);
}
addEventListener('resize', lay); document.fonts?.ready.then(lay);
function reset() {
  stop(); state = 'idle';
  root.classList.add('g-live'); root.classList.remove('g-run', 'g-done');
  $$('.g-on,.g-hit,.g-ok').forEach(el => el.classList.remove('g-on', 'g-hit', 'g-ok'));
  papers.forEach(p => p.classList.add('g-loose')); lay();
  label.textContent = 'Go'; now.textContent = '';
}
function finish() {
  stop(); state = 'done'; papers.forEach(p => p.classList.remove('g-loose'));
  $$('[data-s]').forEach(on); marks.concat(said).forEach(hit); jobs.forEach(j => j.classList.add('g-ok'));
  root.classList.remove('g-run'); root.classList.add('g-done');
  label.textContent = 'Done'; now.textContent = 'Done. The files, notes, form, schedule and Asana are finished.';
}
function show() { // only scrolls when the results would be cut off
  const end = $('.g-jobs').getBoundingClientRect().bottom, top = $('.g-top');
  if (end > innerHeight) (end - top.getBoundingClientRect().top < innerHeight - 16 ? top : btn).scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth', block: 'start'});
}
function go() {
  stop(); playhead(1); show();
  if (calm.matches) return finish();
  state = 'run'; root.classList.add('g-run'); label.textContent = 'Claude';
  const [files, notes, brief, plan] = jobs.map(j => $$('[data-s]', j));
  const run = (els, from, gap) => els.forEach((el, k) => at(from + k * gap, () => on(el)));
  papers.forEach((p, k) => at([250, 300, 350, 400, 450, 550, 610, 670, 850, 1050][k], () => p.classList.remove('g-loose')));
  run(files, 850, 90);
  run(notes, 1500, 350); marks.forEach((m, k) => at(1500 + k * 350, () => hit(m))); at(1850, () => hit(said));
  run(brief, 2400, 130); run(plan, 3000, 180);
  [1500, 2400, 2950, 3600].forEach((t, i) => at(t, () => jobs[i].classList.add('g-ok')));
  at(4000, finish);
}
btn.onclick = () => {
  if (state === 'idle') go();
  if (state === 'done' && !calm.matches) { reset(); playhead(1); at(500, go); }
};

root.classList.add('g-still'); reset(); playhead(0); // no motion while the page sets itself up
setTimeout(() => root.classList.remove('g-still'), 100);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (state === 'idle') record(); } }, {threshold: .6}).observe($('.g-rec'));
})();
