// What I say while we record becomes a clip on my track. Go: Claude carries each clip into the brief, where it opens into a note,
// then sorts the files and sets the dates. Last, each place says it is done. The episode is made up.
(() => {
const section = document.getElementById('go'), root = section.querySelector('.in');
const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const stage = $('.g-stage'), btn = $('.g-btn'), label = $('.g-btn span'), now = $('.g-now'), hand = $('.g-hand');
const files = $('.g-files'), brief = $('.g-brief'), asana = $('.g-asana');
const marks = $$('.g-mark'), says = $$('.g-say'), notes = $$('.g-notes li'), done = $$('.g-done');
const LENGTH = 47 * 60 + 12, ME = [[.046, .126], [.367, .457], [.671, .756]]; // when I speak, in shares of the recording
let state = 'idle', frame = 0, speed = 1, alone = () => {}; // idle, rec, ready, run, done
const on = (el, yes = true) => el.classList.toggle('g-on', yes);
const set = (...names) => { root.classList.remove('g-roll', 'g-ready', 'g-set', 'g-out'); root.classList.add('g-live', ...names); };
const stop = () => { alone(); cancelAnimationFrame(frame); };
const small = () => innerWidth <= 820;
const soft = u => u * u * (3 - 2 * u), swing = u => u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;

// Runs cues on one clock: [start, length, what to draw at 0..1]. A hidden tab simply pauses it.
function roll(cues) {
  cancelAnimationFrame(frame); speed = 1;
  let t = 0, last = performance.now(), left = cues;
  (function f(time) {
    if (!away(section)) t += Math.min(50, Math.max(0, time - last)) * speed * hurry;
    last = time;
    left = left.filter(([start, length, draw]) => { if (t < start) return true; const u = length ? Math.min(1, (t - start) / length) : 1; draw(u); return u < 1; });
    if (left.length) frame = requestAnimationFrame(f);
  })(last);
}

// The waveforms. Host and guest take turns, and both stop when I speak.
const noise = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1);
function wave(n, height, name = '') {
  const half = odd => `<path class="${odd ? 'g-odd' : ''}" vector-effect="non-scaling-stroke" d="${Array.from({length: n}, (_, i) => i % 2 === odd ? `M${i * 4 + 2} ${22 - height(i)}V${22 + height(i)}` : '').join('')}"/>`;
  return `<svg class="g-wave ${name}" viewBox="0 0 ${n * 4} 44" preserveAspectRatio="none">${half(0)}${half(1)}</svg>`;
}
{
  const N = 220, host = [[0, .046], [.126, .16], [.235, .265], [.33, .367], [.457, .5], [.585, .61], [.756, .79], [.86, .88], [.96, 1]];
  const inside = (list, x) => list.some(([a, b]) => x >= a && x < b);
  const track = hosting => wave(N, i => {
    const x = i / N, talks = !inside(ME, x) && inside(host, x) === hosting;
    return talks ? 4 + 14 * (.35 + .65 * Math.abs(Math.sin(i * .31))) * (.35 + .65 * noise(i + (hosting ? 7 : 0))) : .6;
  });
  $('.g-taped').insertAdjacentHTML('afterbegin', track(true) + track(false));
  notes.forEach((li, k) => {
    const mine = i => 3 + 13 * noise(i + k * 9 + 3);
    marks[k].firstElementChild.innerHTML = li.querySelector('.g-clip').innerHTML = wave(15, mine);
    li.insertAdjacentHTML('beforeend', wave(76, i => mine(i % 15 + (i / 15 | 0) * 5) * 1.2, 'g-hum'));
  });
  // each word on its own, so they arrive as I speak
  const wrap = el => [...el.childNodes].forEach(n => n.nodeType === 3 ? n.replaceWith(...n.data.split(/(?<= )/).map(w => Object.assign(document.createElement('span'), {textContent: w}))) : wrap(n));
  says.forEach(wrap);
}

function playhead(p) {
  const s = Math.round(p * LENGTH), two = n => String(n).padStart(2, '0');
  stage.style.setProperty('--p', p * 100 + '%');
  $('.g-clock time').textContent = `${two(Math.floor(s / 60))}:${two(s % 60)}`;
  $('.g-word').textContent = p < 1 ? 'Recording' : 'Recorded';
  root.classList.toggle('g-hot', p < 1);
  says.forEach((el, i) => {
    const words = el.querySelectorAll('span'), said = Math.ceil((p - ME[i][0]) / (ME[i][1] - ME[i][0]) * words.length);
    on(el, said > 0); words.forEach((w, k) => on(w, k < said));
  });
}
function button(text, name = text) { label.textContent = text; name === text ? btn.removeAttribute('aria-label') : btn.setAttribute('aria-label', name); }

function reset() {
  stop(); state = 'idle'; root.classList.add('g-still'); set('g-roll'); stage.classList.remove('g-big');
  $$('.g-on,.g-off,.g-open,.g-fly,.g-grab').forEach(el => el.classList.remove('g-on', 'g-off', 'g-open', 'g-fly', 'g-grab'));
  $$('.g-clip').forEach(c => c.removeAttribute('style'));
  button('Stop', 'Stop recording'); now.textContent = ''; playhead(0);
  stage.offsetWidth; root.classList.remove('g-still'); stage.classList.add('g-big');
}
function record() { // the tape slows down while I speak, so the words can be read
  state = 'rec';
  const knots = [[250, 0], [300, ME[0][0]], [900, ME[0][1]], [300, ME[1][0]], [900, ME[1][1]], [300, ME[2][0]], [900, ME[2][1]], [400, 1]];
  let t = 0, from = 0;
  roll([...knots.map(([ms, to], k) => { const a = from, start = t; from = to; t += ms; return [start, ms, u => playhead(a + (to - a) * (k % 2 ? soft(u) : u))]; }), [t + 200, 0, ready]]);
}
function ready() {
  stop(); state = 'ready'; playhead(1); stage.classList.remove('g-big'); set('g-ready', 'g-set'); button('Go');
  now.textContent = 'The recording is over. Press Go.';
  alone = unattended(section, small() ? $('.g-tracks') : stage, 1000, () => go(false));
}

// where a point of an element is on the stage
function spot(el, x = .5, y = .5) { const a = stage.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left + b.width * x, b.top - a.top + b.height * y]; }
let at = [0, 0];
const point = p => { at = p; hand.style.transform = `translate(${p[0]}px,${p[1]}px)`; };
function reach(start, ms, target) { // the hand moves to something, on a slight curve
  let from; return [start, ms, u => { from ??= at; const [x, y] = target(), e = swing(u), bow = Math.sin(Math.PI * e) * 22; point([from[0] + (x - from[0]) * e, from[1] + (y - from[1]) * e - bow]); }];
}
function carry(start, ms, k) { // the clip comes off the track and goes down into its line in the brief
  const li = notes[k], clip = li.querySelector('.g-clip'), slot = li.querySelector('.g-sheet');
  return [[start, 0, () => { hand.classList.add('g-grab'); li.classList.add('g-fly'); marks[k].classList.add('g-off'); says[k].classList.add('g-off'); }],
    [start, ms, u => {
      const a = spot(marks[k]), b = spot(slot), lift = Math.min(1, u / .22), e = swing(Math.max(0, (u - .14) / .86)), up = soft(lift) * (1 - e ** 3);
      const down = a[0] < b[0] - 60 ? [.8, .12] : [.12, .8]; // from the left it goes round the pile of files
      const via = [a[0] + (b[0] - a[0]) * down[0], a[1] + (b[1] - a[1]) * down[1]], q = i => (1 - e) ** 2 * a[i] + 2 * e * (1 - e) * via[i] + e * e * b[i];
      const x = q(0), y = q(1) - 14 * up, wide = marks[k].offsetWidth / clip.offsetWidth, size = (wide + (1 - wide) * e) * (1 + .28 * up);
      const lean = Math.sin(Math.PI * e) * Math.max(-9, Math.min(9, (b[0] - a[0]) / 40)) - 3 * up;
      clip.style.transform = `translate(${x - b[0]}px,${y - b[1]}px) rotate(${lean}deg) scale(${size})`;
      clip.style.boxShadow = `0 ${16 * up}px ${26 * up}px rgba(23,22,19,${.26 * up})`;
      point([x + clip.offsetWidth * .22 * size, y + clip.offsetHeight * .2 * size]);
    }],
    [start + ms, 0, () => { clip.removeAttribute('style'); li.classList.remove('g-fly'); li.classList.add('g-open'); hand.classList.remove('g-grab'); }]];
}
function finish() {
  stop(); state = 'done'; shown(section); set('g-set'); stage.classList.remove('g-big'); playhead(1);
  marks.forEach(m => m.classList.add('g-off')); says.forEach(s => s.classList.add('g-off'));
  notes.forEach(li => { li.classList.remove('g-fly'); li.classList.add('g-open'); li.querySelector('.g-clip').removeAttribute('style'); });
  [files, brief, asana, ...done].forEach(el => on(el)); on(hand, false); button('Play it again');
  now.textContent = 'Done. What I said is in the brief as three notes and sent to the editors, the footage is sorted, named and uploaded, and Asana is updated.';
}
let pressed = 0;
function go(byHand) {
  stop(); if (calm) return finish();
  state = 'run'; pressed = performance.now(); set('g-set'); button('Play it again'); now.textContent = '';
  if (byHand && small()) inView(brief); // a page that plays by itself never scrolls
  point(spot(btn, .5, .6)); on(hand);
  const cues = []; let t = 180;
  [[480, 900, 380], [360, 760, 120], [360, 760, 60]].forEach(([to, ms, rest], k) => {
    cues.push(reach(t, to, () => { const a = spot(marks[k]); return [a[0] + 12, a[1] + 8]; }), ...carry(t + to, ms, k)); t += to + ms + rest;
  });
  cues.push(reach(t, 420, () => spot(files, .5, .4)), [t + 300, 0, () => on(files)],
    reach(t + 760, 480, () => { const p = spot(brief.querySelector('.g-claude'), 0, 0); return [p[0] - 21, p[1] - 19]; }),
    [t + 1200, 0, () => { on(brief); on(hand, false); }], [t + 1400, 0, () => on(asana)],
    ...done.map((el, k) => [t + 2300 + k * 260, 0, () => on(el)]), [t + 3200, 0, finish]);
  roll(cues);
}
btn.onclick = () => {
  if (state === 'ready') return go(true);
  if (state === 'idle') record();
  if (state === 'rec') { speed = 9; return; } // Stop: run to the end of the tape
  if (state === 'run' && performance.now() - pressed < 700) return; // a double click on Go
  if (calm) { reset(); return ready(); }
  stop(); state = 'rec'; root.classList.add('g-out'); on(hand, false);
  roll([[230, 0, () => { reset(); record(); }]]);
};

try { CSS.registerProperty({name: '--go-z', syntax: '<number>', inherits: true, initialValue: '0'}); } catch {}
if (calm) { root.classList.add('g-live'); finish(); now.textContent = ''; return; }
reset();
// Starts once most of the stage is on screen.
whenOnStage(section, small() ? $('.g-tracks') : stage, () => { if (state === 'idle') record(); }, .6);
})();
