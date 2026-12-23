// Shared by every sample on the page.
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Runs steps one after another. Each step is [wait in ms, function]. Returns a function that stops it.
// With reduced motion everything lands at once.
function play(steps) {
  if (calm) { steps.forEach(s => s[1]()); return () => {}; }
  let i = 0, timer;
  const next = () => { if (i < steps.length) timer = setTimeout(() => { steps[i++][1](); next(); }, steps[i][0]); };
  next();
  return () => clearTimeout(timer);
}
// On a phone the result can sit below the button: bring it into view.
const glide = calm ? 'auto' : 'smooth';
function reveal(el, share = .55) { if (el.getBoundingClientRect().top > innerHeight * share) el.scrollIntoView({behavior: glide, block: 'start'}); }
function inView(el) { el.scrollIntoView({behavior: glide, block: 'nearest'}); }
// Greys a button out while its sample runs, without taking the keyboard focus away.
function busy(button, on) { button.setAttribute('aria-disabled', on); }
const isBusy = button => button.getAttribute('aria-disabled') === 'true';
