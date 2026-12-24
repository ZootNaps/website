// Shared by every sample on the page.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Runs steps one after another, on the section's clock. Each step is [wait in ms, function]. Returns a function that stops it.
// With reduced motion everything lands at once.
function play(section, steps) {
  if (calm) { steps.forEach(s => s[1]()); return () => {}; }
  let i = 0, halt = () => {}, over = false;
  (function next() { if (i < steps.length && !over) halt = later(section, steps[i][0], () => { if (over) return; steps[i++][1](); next(); }); })();
  return () => { over = true; halt(); };
}
const glide = calm ? 'auto' : 'smooth';
function inView(el) { el.scrollIntoView({behavior: glide, block: 'nearest'}); }
// Greys a button out while its sample runs, without taking the keyboard focus away.
function busy(button, on) { button.setAttribute('aria-disabled', on); }
const isBusy = button => button.getAttribute('aria-disabled') === 'true';
// One thing plays at a time. The section that fills the screen is the one on stage; a sample starts once its section has come to rest there,
// and anything still running in a section that has been scrolled away stands still.
let onStage = null;
const waiting = [], samples = new Set();
// Scrolling down waits until the section's sample has made its point. A push to go on meanwhile plays the rest of it quickly.
const PUSH = 7, played = new Set();
let hurry = 1, ready = () => {};
function shown(section) { if (played.has(section)) return; played.add(section); if (section === onStage) hurry = 1; ready(); }
{
  const all = [...document.querySelectorAll('main section')], share = el => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight); };
  const look = () => { // the section with the most of itself, or of the screen, showing
    let best = .55; onStage = null;
    all.forEach(s => { const v = share(s); if (v > best) { best = v; onStage = s; } });
    all.forEach(s => { if (share(s) > .35) s.classList.add('seen'); });
  };
  let timer;
  let before = null;
  const arrive = () => { // a new section on stage
    if (onStage === before) return;
    before = onStage; hurry = 1; ready();
    if (onStage && !played.has(onStage)) { const s = onStage; later(s, samples.has(s) ? 16000 : 500, () => shown(s)); } // nothing to play, or something went wrong: never hold for long
  };
  const settle = () => { look(); clearTimeout(timer); timer = setTimeout(() => { look(); arrive(); waiting.filter(w => w.section === onStage && share(w.view) >= w.most).forEach(w => { waiting.splice(waiting.indexOf(w), 1); w.fn(); }); }, 180); };
  if (!calm) document.documentElement.classList.add('steps');
  ['scroll', 'resize', 'load'].forEach(e => addEventListener(e, settle, {passive: true}));
  setTimeout(settle);
}
// On a desktop, any scroll down, however hard, goes to the next section and no further. Scrolling up is free, and comes to rest on a whole section.
// A section taller than the screen is scrolled to its end first.
if (!calm) {
  const stops = [...document.querySelectorAll('body>header,main>section,body>footer')], ends = 'onscrollend' in window;
  let y0 = scrollY, down = true, at = -1, aim = -1, timer, moving = 0;
  const steps = () => innerWidth > 860 && innerHeight > 480 && stops.length > 1;
  const top = i => Math.min(document.documentElement.scrollHeight - innerHeight, Math.round(stops[i].getBoundingClientRect().top + scrollY));
  const room = i => i ? Math.max(0, stops[i].offsetHeight - innerHeight) : 0; // how far a tall section can be scrolled
  const here = () => Math.max(0, stops.findLastIndex((_, k) => top(k) <= scrollY + 2));
  const to = y => { if (Math.abs(y - scrollY) > 2) { moving = performance.now(); scrollTo({top: y, behavior: 'smooth'}); } };
  const going = () => performance.now() - moving < 900; // on its way to a section
  const free = i => !stops[i].matches('main>section') || played.has(stops[i]);

  // the way on, for a click, and the sign that this section is done
  const next = document.createElement('button');
  next.type = 'button'; next.className = 'next'; next.setAttribute('aria-label', 'Next section'); next.innerHTML = '<span>Next</span>';
  document.body.append(next);
  const now = () => going() && at >= 0 ? at : here();
  ready = () => {
    const i = now(), some = steps() && i > 0 && i < stops.length - 1;
    next.classList.toggle('on', some && free(i)); next.classList.toggle('wait', some && !free(i));
    next.firstChild.textContent = free(i) ? 'Next' : 'Playing'; next.setAttribute('aria-label', free(i) ? 'Next section' : 'Playing. Press to finish it sooner');
  };
  const forward = () => {
    const i = now();
    if (i >= stops.length - 1) return;
    if (!free(i)) { if (stops[i] === onStage) hurry = PUSH; return; }
    at = i + 1; to(top(at)); ready();
  };
  next.onclick = forward;

  const rest = () => {
    moving = 0;
    if (!steps()) { at = -1; return ready(); }
    if (aim >= 0) { at = aim; aim = -1; to(Math.max(top(at), Math.min(top(at) + room(at), scrollY))); return ready(); }
    const i = here(), end = top(i) + room(i);
    at = i;
    if (scrollY > end + 2 && i < stops.length - 1) { if (down) at = i + 1; to(down ? top(at) : end); }
    ready();
  };
  const soon = ms => { clearTimeout(timer); timer = setTimeout(rest, ms); };

  // One push of the wheel or swipe of the trackpad is one step. A swipe goes on sending smaller and smaller movements after the fingers have left:
  // they belong to the same push, until it has been quiet for a moment or a new, stronger swipe begins.
  let last = 0, size = 0, spent = false, began = 0;
  addEventListener('wheel', e => {
    if (!steps() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const t = performance.now(), push = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
    if (e.deltaY < 0) { spent = false; last = 0; moving = 0; soon(220); return; }
    e.preventDefault();
    if (t - last > 160 || (push > size * 1.5 + 12 && t - began > 700)) spent = false;
    last = t; size = push;
    if (spent) return;
    const i = now(), end = top(i) + room(i);
    if (!going() && scrollY < end - 2) { scrollTo({top: Math.min(end, scrollY + push), behavior: 'instant'}); if (scrollY >= end - 2) spent = true; return; }
    spent = true; began = t; forward();
  }, {passive: false});
  addEventListener('keydown', e => {
    if (!steps() || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !['ArrowDown', 'PageDown', ' '].includes(e.key) || e.target.closest('input,textarea,select')) return;
    if (e.key === ' ' && e.target.closest('button,a')) return;
    const i = now(), end = top(i) + room(i);
    e.preventDefault();
    if (!going() && scrollY < end - 2) return scrollTo({top: Math.min(end, scrollY + (e.key === 'ArrowDown' ? 60 : innerHeight * .8)), behavior: 'instant'});
    if (!e.repeat) forward();
  });

  addEventListener('scroll', () => { if (scrollY !== y0) down = scrollY > y0; y0 = scrollY; if (!ends) soon(160); }, {passive: true});
  if (ends) addEventListener('scrollend', () => soon(40));
  addEventListener('click', e => { // a link goes where it says
    const link = e.target.closest('a[href^="#"]'), i = link ? stops.findIndex(s => '#' + s.id === link.hash) : -1;
    if (steps() && i >= 0) { aim = i; soon(40); }
  }, true);
  addEventListener('focusin', e => { // the keyboard brings its section with it
    const i = stops.findIndex(s => s.contains(e.target));
    if (steps() && i >= 0 && (i !== at || room(i)) && e.target.matches(':focus-visible')) { aim = i; soon(40); }
  });
  addEventListener('resize', () => { if (steps() && at >= 0) scrollTo({top: top(at), behavior: 'instant'}); else soon(200); ready(); });
  addEventListener('load', () => soon(100));
}
const away = section => !!onStage && onStage !== section;
// Runs fn once, when the section is on stage and this share of the view can be seen.
function whenOnStage(section, view, fn, most = .6) { samples.add(section); waiting.push({section, view, fn, most}); }
// Runs step(ms gone) every frame until it returns true. The clock stands still while the section is scrolled away. Returns a function that stops it.
function ticking(section, step) {
  let last = performance.now(), gone = 0, frame, over = false;
  (function next(now) {
    if (over) return;
    if (!away(section)) gone += Math.min(50, Math.max(0, now - last)) * hurry;
    last = now;
    if (!step(gone)) frame = requestAnimationFrame(next);
  })(last);
  return () => { over = true; cancelAnimationFrame(frame); };
}
const later = (section, ms, fn) => ticking(section, t => t >= ms && (fn(), true));
// If a visitor only looks, the sample carries on by itself. Moving the mouse or a key press in the section starts the wait again,
// it only counts while the section is in view, and it never runs with reduced motion or while the keyboard is in the section.
function unattended(root, view, ms, fn) {
  if (calm) return () => {};
  let left = ms, seen = false, last = performance.now();
  const again = () => { left = ms; }, events = ['pointermove', 'pointerdown', 'keydown'];
  events.forEach(e => root.addEventListener(e, again, {passive: true}));
  // in view: most of it, or most of the screen when it is taller than the screen
  const watch = new IntersectionObserver(e => { const {intersectionRect: on, boundingClientRect: all, rootBounds: win} = e.at(-1); seen = on.height >= .8 * Math.min(all.height, win.height); }, {threshold: Array.from({length: 21}, (_, i) => i / 20)}); watch.observe(view);
  const stop = () => { clearInterval(timer); watch.disconnect(); events.forEach(e => root.removeEventListener(e, again)); };
  const timer = setInterval(() => {
    const now = performance.now(), gone = Math.min(500, now - last); last = now;
    if (hurry > 1 && onStage === root) { stop(); return fn(); }
    if (!seen || away(root) || document.hidden || root.contains(document.activeElement)) return;
    if ((left -= gone) <= 0) { stop(); fn(); }
  }, 100);
  return stop;
}
// Samples that play by themselves stay quiet for screen readers until the visitor presses something in that section.
document.querySelectorAll('main section').forEach(s => {
  const live = [...s.querySelectorAll('[aria-live],[role=status]')], set = v => live.forEach(e => e.setAttribute('aria-live', v));
  set('off'); s.addEventListener('click', () => set('polite'), {capture: true, once: true});
});
