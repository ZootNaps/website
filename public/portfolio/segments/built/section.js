// What I've built: one dot for every change saved on GitHub, on a true calendar, so the quiet months stay empty.
(() => {
const root = document.getElementById('built'); if (!root) return;
const pic = document.getElementById('b-pic'), months = document.getElementById('b-months');
// [day, changes that day]; day 0 is 1 May 2025, the last day drawn is 23 December 2026
const DAYS = [[1,5],[2,5],[3,1],[7,3],[8,6],[13,5],[18,12],[19,18],[20,15],[21,5],[22,6],[26,9],[27,9],[28,19],[29,5],[32,19],[33,3],[34,5],[35,4],[41,1],[49,7],[56,7],[78,2],[81,2],[95,6],[96,1],[105,1],[125,1],[159,5],[220,1],[221,2],[226,4],[240,1],[261,4],[262,5],[267,5],[268,1],[269,4],[270,3],[273,3],[276,2],[279,4],[280,6],[281,4],[291,31],[298,6],[299,1],[302,2],[304,2],[305,10],[306,1],[307,3],[308,4],[309,1],[312,4],[313,2],[314,4],[315,5],[424,7],[428,66],[431,1],[432,10],[438,1],[443,3],[444,2],[446,1],[478,2],[522,12],[533,20],[536,48],[537,54],[538,37],[539,6],[540,17],[541,20],[543,2],[544,30],[545,35],[546,1],[547,1],[548,3],[549,2],[550,1],[551,20],[552,26],[553,2],[554,58],[555,34],[556,3],[558,25],[561,39],[562,1],[563,34],[564,26],[565,2],[566,2],[571,5],[578,1],[579,3],[580,2],[581,1],[585,6],[586,14],[587,3],[592,22],[593,17],[594,12],[595,4],[596,4],[599,3],[600,37]];
const START = Date.UTC(2025, 4, 1), slim = matchMedia('(max-width:640px)');
const dayOf = (y, m) => (Date.UTC(y, m, 1) - START) / 864e5;
let cols = [], drawn = calm, width;

function draw() {
  // a pile for every week; on a phone, for every month
  const L = slim.matches ? {w: 350, h: 196, span: 610, across: 5, r: 1.35, gap: 3.25} : {w: 1200, h: 292, span: 602, across: 3, r: 1.95, gap: 4.6};
  const month = d => { const t = new Date(START + d * 864e5); return (t.getUTCFullYear() - 2025) * 12 + t.getUTCMonth() - 4; };
  const start = d => slim.matches ? dayOf(2025, 4 + month(d)) : d - d % 7, piles = new Map();
  for (const [d, n] of DAYS) piles.set(start(d), (piles.get(start(d)) || 0) + n);
  width = L.w;
  pic.innerHTML = `<svg viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true">` + [...piles].map(([d, n]) => '<g>' + Array.from({length: n}, (_, i) => {
    const x = d / L.span * L.w + L.r + i % L.across * L.gap, y = L.h - 5 - L.r - Math.floor(i / L.across) * L.gap;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${L.r}" style="--x:${(20 + Math.sin(i * 12.9 + d) * 60).toFixed()}px;--y:${(-60 + Math.cos(i * 7.3 + d * 3) * 70).toFixed()}px"/>`;
  }).join('') + '</g>').join('') + `<path class="floor" d="M0 ${L.h - 1}H${L.w}"/><path class="head" d="M0 6V${L.h}"/><circle class="knob" cx="0" cy="6" r="6"/></svg>`;
  const labels = slim.matches ? [[2025, 4, 'May 2025'], [2026, 0, 'Jan 2026'], [2026, 6, 'Jul'], [2026, 9, 'Oct']] : [[2025, 4, 'May 2025'], [2025, 7, 'Aug'], [2025, 10, 'Nov'], [2026, 1, 'Feb 2026'], [2026, 4, 'May'], [2026, 7, 'Aug'], [2026, 10, 'Nov']];
  months.innerHTML = labels.map(([y, m, t]) => `<span style="left:${(dayOf(y, m) / L.span * 100).toFixed(2)}%">${t}</span>`).join('');
  cols = [...pic.querySelectorAll('g')]; cols.at = [...piles.keys()].map(d => d / L.span);
  if (drawn) cols.forEach(g => g.classList.add('on'));
  move(drawn ? 1 : 0);
}
const move = t => pic.querySelectorAll('.head,.knob').forEach(e => e.setAttribute('transform', `translate(${t * width} 0)`));
function run() { // the line crosses the calendar once and the dots drop in behind it
  drawn = true;
  ticking(root, gone => {
    const t = Math.min(1, gone / 2200);
    cols.forEach((g, i) => { if (cols.at[i] <= t) g.classList.add('on'); });
    move(t);
    if (t >= 1) shown(root);
    return t >= 1;
  });
}
slim.addEventListener('change', draw);
draw();
if (!drawn) whenOnStage(root, pic, run, .5);
})();
