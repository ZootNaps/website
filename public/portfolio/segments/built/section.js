// What I've built: one dot for every round of changes. The counts come from each project's history; docs/built-facts.md has the commands.
(() => {
const root = document.getElementById('built'); if (!root) return;
const pic = document.getElementById('b-pic'), buttons = [...root.querySelectorAll('.b-list button')];
// [day, changes that day]; day 0 is 1 December 2025
const DAYS = {
  streamchat: [[6,2],[7,1],[11,3],[47,4],[48,5],[53,3],[54,1],[55,4],[56,3],[59,3],[62,2],[65,9],[66,1],[67,3],[76,3],[77,28],[83,4],[84,2],[88,2],[90,9],[91,3],[92,1],[93,3],[94,5],[98,6],[100,9]],
  storyboard: [[213,1],[214,64],[216,1],[218,10],[224,1],[264,2],[344,2]],
  dashboard: [[214,1]],
  fantasy: [[319,20],[322,52],[323,50],[324,37],[329,1],[330,33],[331,27],[332,1],[333,1],[335,1],[337,1],[339,2],[344,19],[347,5],[348,1],[349,2],[350,8],[351,1],[357,4],[367,1],[372,1],[378,12],[379,5],[382,1]],
  overlay: [[325,6],[326,17],[327,20],[330,4],[372,1],[373,1],[385,1]],
  brain: [[334,3],[335,1],[337,24],[338,21],[339,7],[340,55],[341,33],[343,1],[344,2],[346,18],[347,16],[348,5],[349,9],[350,13],[351,1],[352,2],[365,3],[366,2],[371,6],[372,9],[373,1],[377,5],[378,3],[379,23],[380,1],[381,4],[382,3],[385,13]],
  shorts: [[349,17],[372,1],[373,1],[385,1]],
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, slim = matchMedia('(max-width:640px)');
const byDay = {}; // day -> the project of every change made that day
for (const k in DAYS) for (const [d, n] of DAYS[k]) (byDay[d] ||= []).push(...Array(n).fill(k));
const days = Object.keys(byDay).map(Number).sort((a, b) => a - b);
let cols = [], shown = calm, open = '', width;

function draw() {
  // wide: two dots across in each column. phone: one
  const L = slim.matches ? {w: 335, across: 1, r: 1.55, gap: 3.5} : {w: 1120, across: 2, r: 2.8, gap: 7};
  const pitch = (L.w - 8) / days.length, most = Math.max(...days.map(d => Math.ceil(byDay[d].length / L.across))), h = most * L.gap, mid = h / 2;
  let out = '';
  days.forEach((d, i) => {
    const x0 = pitch * i + L.r, rows = Math.ceil(byDay[d].length / L.across);
    out += '<g>' + byDay[d].map((k, n) => {
      const row = Math.floor(n / L.across), step = Math.ceil(row / 2) * (row % 2 ? -1 : 1); // out from the middle, both ways
      return `<circle data-k="${k}" cx="${(x0 + n % L.across * L.gap).toFixed(1)}" cy="${(mid + step * L.gap).toFixed(1)}" r="${L.r}" style="--x:${(20 + Math.sin(n * 12.9 + d) * 60).toFixed()}px;--y:${(Math.cos(n * 7.3 + d * 3) * 110).toFixed()}px"/>`;
    }).join('') + '</g>';
  });
  const labels = '<span style="left:0">December 2025</span><span style="right:0">December 2026</span>';
  document.getElementById('b-months').innerHTML = labels;
  pic.innerHTML = `<svg viewBox="0 0 ${L.w} ${h}" aria-hidden="true">${out}<path class="head" d="M0 6V${h}"/><circle class="knob" cx="0" cy="6" r="6"/></svg>`;
  width = L.w; move(shown ? 1 : 0);
  cols = [...pic.querySelectorAll('g')];
  if (shown) { cols.forEach(g => g.classList.add('on')); }
  light(open);
}
const move = t => pic.querySelectorAll('.head,.knob').forEach(e => e.setAttribute('transform', `translate(${t * (width - 6)} 0)`));
function light(k) { // no dots to show for a project without a history, so leave the picture alone
  pic.classList.toggle('pick', !!DAYS[k]);
  pic.querySelectorAll('g circle').forEach(c => c.classList.toggle('hit', c.dataset.k === k));
}
function pick(k) {
  open = open === k ? '' : k;
  for (const b of buttons) { const on = b.dataset.k === open; b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on; }
  light(open);
}
for (const b of buttons) {
  b.onclick = () => pick(b.dataset.k);
  b.onpointerenter = e => { if (e.pointerType === 'mouse') light(b.dataset.k); };
  b.onpointerleave = () => light(open);
}
document.getElementById('b-all').onclick = e => { // the rest, and move to the first of them
  root.querySelector('.b-list').classList.add('all'); e.target.remove(); root.querySelector('.b-rest button').focus();
};
function play() {
  shown = true;
  const t0 = performance.now(), ms = 2200;
  (function step(now) {
    const n = Math.max(0, now - t0) / ms * cols.length;
    cols.forEach((g, i) => { if (i <= n) g.classList.add('on'); });
    move(Math.min(1, Math.max(0, n - 14) / cols.length)); // the line follows the dots as they settle
    if (n < cols.length + 14) requestAnimationFrame(step);
  })(t0);
}
slim.addEventListener('change', draw);
if (!('IntersectionObserver' in window)) shown = true;
draw();
if (!shown) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); play(); } }, {threshold: .35}).observe(pic);
})();
