// AI Explained: 13 people seen from above. Each week they get up from last week's seats and take this week's.
(() => {
const pics = [...document.querySelectorAll('#teach .weeks svg')], N = 13, turn = Math.PI/180;
// a place is [x, y, direction faced in degrees, 0 is up]
const front = [135, 34, 180], rows = [[78, [-33, 0, 33]], [120, [-39, -13, 13, 39]], [162, [-41, -20.5, 0, 20.5, 41]]]
  .flatMap(([r, all]) => all.map(a => [135 + r*Math.sin(a*turn), 34 + r*Math.cos(a*turn), -a]));
const ring = Array.from({length: N}, (_, i) => { const a = i*360/N; return [135 + 92*Math.sin(a*turn), 116 - 92*Math.cos(a*turn), a + 180]; });
// who sits where: person 0 is me
const lesson = teacher => { const seats = [...rows]; return Array.from({length: N}, (_, i) => i === teacher ? front : seats[(i + 11 - (i > teacher)) % 12]); };
const WEEKS = [{at: lesson(0), talks: 0}, {at: ring, talks: 9}, {at: lesson(5), talks: 5}, {at: ring, talks: 3}];
const board = '<path d="M91 6H179"/>', THINGS = [board, '<rect x="103" y="93" width="64" height="46" rx="5"/><path d="M103 105H167M113 117H141M113 127H153"/>', board, '<path d="M101 115L135 87L169 115M109 109V145H161V109M128 145V125H142V145"/>'];
const put = ([x, y, a], from = a) => `translate(${x}px,${y}px) rotate(${a + 360*Math.round((from - a)/360)}deg)`;
const label = ([x, y], w) => w % 2 ? [135 + (x - 135)*.68, 116 + (y - 116)*.68 + 6] : w ? [x + 2, y + 36] : [x + 40, y + 6];

pics.forEach((svg, w) => {
  const {at, talks} = WEEKS[w], [mx, my] = label(at[0], w);
  svg.innerHTML = `<g class="thing">${THINGS[w]}</g>` + at.map((p, i) => `<g class="who${i === talks ? ' talks' : ''}"><rect x="-17" y="-6" width="34" height="16" rx="8"/><circle r="8.5" cy="-1"/></g>`).join('') + `<text x="${mx}" y="${my}">Me</text>`;
  const people = [...svg.querySelectorAll('.who')];
  const sit = () => people.forEach((g, i) => g.style.transform = put(at[i]));
  if (calm || !w) return sit();
  people.forEach((g, i) => { g.style.transform = put(WEEKS[w - 1].at[i], at[i][2]); g.style.transitionDelay = i*25 + 'ms'; });
  svg.classList.add('before');
  svg.go = () => { sit(); svg.classList.remove('before'); };
});

if (calm) return;
pics.slice(1).forEach((svg, i) => whenOnStage(svg.closest('section'), svg, () => later(svg.closest('section'), 300 + (innerWidth > 1000 ? i*900 : i % 2*500), () => { svg.go(); if (i === 2) shown(svg.closest('section')); }), .7));

// Yellow runs down the sentence in reading order.
const list = document.querySelector('#background .parts'), parts = [...list.querySelectorAll('.part')];
list.classList.add('wait');
parts.forEach((p, i) => whenOnStage(p.closest('section'), p, () => later(p.closest('section'), innerWidth > 1000 ? 200 + i*250 : 100, () => { p.classList.add('on'); if (i === parts.length - 1) shown(p.closest('section')); }), .5));
})();
