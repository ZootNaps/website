// The weekly numbers sample. The show and every figure are made up.
{
const root = document.getElementById('numbers'), $ = q => root.querySelector(q);
const ROWS = [ // one per platform: what it counts, last week, this week
  ['Podcast downloads', 9280, 9610],
  ['Apple followers', 6259, 6221],
  ['Spotify plays', 2910, 3060],
  ['YouTube views', 17880, 21640],
];
const STAR = ROWS.length - 1, WRONG = 5310, DAYS = 7, GOT = 2;

// Seconds. Every frame is drawn from the time alone.
const start = i => .2 + i * .4, CAUGHT = start(STAR) + .3, AGAIN = CAUGHT + 2.4, FIXED = AGAIN + .6, NEXT = FIXED + .7, END = NEXT + .3;

const num = n => Math.round(n).toLocaleString('en-US'), span = (t, a, len) => Math.min(1, Math.max(0, (t - a) / len)), ease = t => 1 - (1 - t) ** 3;
const change = (was, now) => { const n = Math.round((now / was - 1) * 100); return (n < 0 ? '−' : '+') + Math.abs(n) + '%'; };
const calm = matchMedia('(prefers-reduced-motion:reduce)'), run = $('.run'), big = $('.big');
let frame = 0;

$('tbody').innerHTML = ROWS.map((r, i) => `<tr${i === STAR ? ' class="star"' : ''}><th scope="row">${r[0]}</th><td></td><td></td></tr>`).join('');
$('.days').innerHTML = [...'MTWTFSS'].map(d => `<i>${d}</i>`).join('');
const trs = [...root.querySelectorAll('tbody tr')], days = [...root.querySelectorAll('.days i')];
const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };

const paint = t => {
  const caught = t >= CAUGHT, fixed = t >= FIXED, bad = caught && !fixed, [, was, is] = ROWS[STAR];
  // The big panel shows each number as it is checked, and stays on the one that is wrong
  const at = ROWS.findLastIndex((_, i) => t >= start(i));
  ROWS.forEach((r, i) => {
    const done = i === STAR ? fixed : t >= start(i) + .25, [, a, b] = r;
    trs[i].classList.toggle('done', done); trs[i].classList.toggle('bad', i === STAR && bad);
    set(trs[i].children[1], done ? num(b) : i === STAR && bad ? num(WRONG) : '');
    set(trs[i].children[2], done ? change(a, b) : i === STAR && bad ? change(a, WRONG) : '');
  });
  $('.sheet').classList.toggle('hush', bad); big.classList.toggle('live', t > 0); big.classList.toggle('bad', bad); big.classList.toggle('done', fixed);
  set($('.what span'), at < 0 ? 'By hand, every Monday' : ROWS[at][0]);
  set($('.figure'), at < 0 ? '1 hour' : at < STAR ? num(ROWS[at][2]) : num(fixed ? mix(WRONG, is, ease(span(t, FIXED, .5))) : WRONG));
  const full = at < 0 ? 0 : at < STAR ? Math.floor(span(t, start(at), .2) * DAYS) : t < AGAIN ? GOT : GOT + Math.floor(span(t, AGAIN, .5) * (DAYS - GOT));
  days.forEach((d, k) => d.classList.toggle('in-file', k < full));
  set($('.why'), fixed ? 'YouTube first sent only two days. My tool caught it and got the rest.' : caught ? 'Only two days came through.' : at < 0 ? 'Four platforms. Four logins. Mind-numbing retyping.' : '');
  $('.next').classList.toggle('on', t >= NEXT);
  const done = t >= END, busy = t > 0 && !done;
  run.setAttribute('aria-disabled', busy); set(run, busy ? 'Working' : done ? 'Run it again' : 'Get this week’s numbers');
};
const mix = (a, b, p) => a + (b - a) * p;

run.onclick = () => {
  if (run.getAttribute('aria-disabled') === 'true') return;
  if (big.getBoundingClientRect().bottom + 90 > innerHeight) scrollTo({top: scrollY + run.getBoundingClientRect().top - 16, behavior: calm.matches ? 'auto' : 'smooth'});
  if (calm.matches) return paint(END);
  const t0 = performance.now();
  cancelAnimationFrame(frame);
  (function tick() { const t = Math.min(END, Math.max(.001, (performance.now() - t0) / 1000)); paint(t); if (t < END) frame = requestAnimationFrame(tick); })();
};
paint(0);
}
