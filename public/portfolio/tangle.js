// The tangle: 20 thin strands, one per step, that comb into ten rows of finished work.
{
// name, how many of the 20 steps go there, what Claude has done there
const JOBS = [['Files', 3, 'sorted, backed up'], ['Booking', 1, 'next recording set up'], ['Calendars', 1, 'blocked for everyone'], ['Asana', 3, 'project built'],
  ['Spreadsheet', 2, 'links filled in'], ['Contractors', 2, 'clear notes sent'], ['Frame.io', 3, 'mistakes found'], ['Legal', 2, 'changes tracked'], ['Show notes', 1, 'written'], ['Slack', 2, 'updates sent']];
const ORDER = [0,3,4,1,2,5,0,3,6,9,7,6,5,4,7,6,8,0,9,3]; // the order one episode visits them

const svg = $('knot'), PTS = 44, STEPS = ORDER.length;
const mix = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4*t*t*t : 1 - (-2*t + 2)**3/2, clip = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t));
const curve = (p, q, r, s, n = PTS) => Array.from({length: n}, (_, i) => { const t = i/(n-1), u = 1-t; return [0,1].map(k => u*u*u*p[k] + 3*u*u*t*q[k] + 3*u*t*t*r[k] + t*t*t*s[k]); });
const split = matchMedia('(min-width:1080px)'); // headline and picture side by side
let L, strands, frame, idle, straight = false;

function setup() {
  const W = svg.clientWidth, tiny = W < 560, dy = tiny ? 42 : split.matches ? clip((innerHeight - 212)/9, 48, 58) : 52;
  L = tiny ? {y0: 240, H: 656, Me: [46, 44], Cl: [52, 176], x: 98, box: [-12, 120, W + 24, 536]} : {y0: 40, H: 9*dy + 80, Me: [42, 4.5*dy + 40], Cl: [234, 4.5*dy + 40], x: 346, box: [170, 0, W - 170, 9*dy + 80]};
  const {y0, H} = L; Object.assign(L, {W, tiny, dy, me: [W/2, H/2], ring: [W*(tiny ? .37 : .38), H/2 - 48], r: 40, R: 46, bead: tiny ? 11 : 13, f: tiny ? 16 : 17}); L.g = L.x + 2*L.bead + (tiny ? 18 : 15);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
  L.spots = JOBS.map((_, i) => { const a = -Math.PI/2 + .31 + i*Math.PI*2/JOBS.length; return [L.me[0] + Math.cos(a)*L.ring[0], L.me[1] + Math.sin(a)*L.ring[1]]; });
  // strand k of job j, counted from the top row: decides where it leaves Claude on a phone
  const count = {}, before = j => JOBS.slice(0, j).reduce((n, x) => n + x[1], 0);
  strands = [];
  ORDER.forEach((j, s) => { for (const back of s < STEPS-1 ? [0, 1] : [0]) {
    const n = strands.length, a = n*2.39996, k = (tiny ? 62 : 90) + (n*47%100)*(tiny ? .7 : 1), b = a + 2.1 + (n%5)*.35, S = L.spots[j], M = L.me;
    const mess = curve(M, [M[0] + Math.cos(a)*k*1.25, M[1] + Math.sin(a)*k], [S[0] + Math.cos(b)*k*.8, S[1] + Math.sin(b)*k*.62], S);
    const at = count[j] || 0; if (!back) count[j] = at + 1;
    const all = JOBS[j][1], nth = Math.min(at, all-1), y = y0 + j*dy, end = [L.x + (3 - all + nth)*L.bead, y]; let neat;
    if (tiny) { const x = L.Cl[0] + 30 - (before(j) + nth)*3.1, r = 20 + (before(j) + nth)*.4; neat = curve([x, L.Cl[1]], [x, L.Cl[1]], [x, y-r], [x, y-r], 14).concat(curve([x, y-r], [x, y-r*.4], [x+r*.6, y], [x+r, y], 18), curve([x+r, y], [x+r, y], end, end, 12)); }
    else { const lean = (nth - (all-1)/2)*8; neat = curve(L.Cl, [L.Cl[0] + 92, L.Cl[1] + lean*2], [L.x - 68, y + lean], [L.x, y], PTS-4).concat(curve([L.x, y], [L.x, y], end, end, 4)); }
    strands.push({j, nth, back, mess, neat, late: (j/JOBS.length)*.32});
  }});
  const hops = ORDER.slice(0, 16).map((j, s) => { const q = ORDER[s+1], a = L.spots[j], b = L.spots[q], mx = (a[0]+b[0])/2, my = (a[1]+b[1])/2, k = .9, n = s%2 ? 1 : -1; return `M${a}C${mix(a[0], 2*L.me[0]-mx, k*.7) + n*30} ${mix(a[1], 2*L.me[1]-my, k*.5)} ${mix(b[0], 2*L.me[0]-mx, k*.45)} ${mix(b[1], 2*L.me[1]-my, k*.8) - n*26} ${b}`; });
  svg.innerHTML = `<rect id="room"/><g id="work">${strands.map(() => '<path pathLength="1"/>').join('')}${hops.map(d => `<path class="hop" pathLength="1" d="${d}"/>`).join('')}</g><path id="out"/><path id="in" pathLength="1"/>`
    + strands.map(s => s.back ? '' : '<circle class="bead" r="5"/>').join('')
    + JOBS.map(([n,, d]) => `<g class="job"><text class="lab" font-size="${L.f}">${n}</text><text class="did" font-size="${L.f - (tiny ? 1 : 0)}">${d}</text></g>`).join('')
    + `<g id="cl"><circle r="${L.R}" fill="#171613"/><text class="hub" y="0" font-size="17" fill="#fff">Claude</text><text class="hub n" id="n" y="19" font-size="14"></text></g>`
    + `<g id="me"><circle r="${L.r}" fill="#ffd43b"/><text class="hub" y="6" font-size="${L.f + 2}">Me</text></g>`
    + `<text class="cap" id="cap" font-size="15">${tiny ? `<tspan x="${L.Me[0] + 56}" y="50">I record and approve</tspan>` : ['I record', 'I approve'].map((t, i) => `<tspan x="${(L.Me[0] + L.r + L.box[0])/2}" y="${L.Me[1] - 18 + i*47}" text-anchor="middle">${t}</tspan>`).join('')}</text>`;
  const all = [...svg.querySelectorAll('#work>path')];
  strands.forEach((s, i) => { s.p = all[i]; });
  let b = 0; const beads = svg.querySelectorAll('.bead'); strands.forEach(s => { if (!s.back) s.bead = beads[b++]; });
  // the order Claude finishes the steps in: down the rows, left to right
  strands.filter(s => !s.back).sort((a, b) => a.j - b.j || a.nth - b.nth).forEach((s, i) => { s.turn = i; });
  L.jobs = [...svg.querySelectorAll('.job')].map((g, j) => { const [t, d] = g.children, [x, y] = L.spots[j], w = t.getComputedTextLength(), left = x < L.me[0], near = tiny && Math.abs(x - L.me[0]) < 60;
    const last = strands.filter(s => !s.back && s.j === j).reduce((m, s) => Math.max(m, s.turn), 0), side = !tiny && Math.abs(y - L.me[1]) < 60;
    return side ? {t, d, w, x: left ? x - w - 12 : x + 12, y: y + 6, last} : {t, d, w, x: clip(x - w/2 + (near ? (left ? -19 : 19) : 0), 2, W - w - 2), y: y < L.me[1] + 9 ? y - 19 : y + 30, last}; });
}

// draw: 0..1 how much of the tangle is drawn. m: 0 tangle, 1 combed. g: 0 Claude is a circle, 1 it holds all the work. done: steps finished, 0..20, then 21 = back to me
function paint(draw, m, g, done) {
  const e = ease(m), Me = [0,1].map(i => mix(L.me[i], L.Me[i], e)), Cl = [0,1].map(i => mix(L.me[i], L.Cl[i], e)), home = clip(done - STEPS);
  strands.forEach((s, i) => { const q = clip(draw*strands.length - i), k = ease(clip(m*1.32 - s.late)), pts = m ? s.mess.map((p, n) => [mix(p[0], s.neat[n][0], k), mix(p[1], s.neat[n][1], k)]) : s.mess;
    s.p.setAttribute('d', 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'));
    s.p.style.strokeDashoffset = s.back ? q-1 : 1-q; s.p.style.opacity = q ? mix(.62, s.back ? 0 : .8, k) : 0;
    if (s.bead) { const [x, y] = pts[PTS-1]; s.bead.setAttribute('cx', x); s.bead.setAttribute('cy', y); s.bead.classList.toggle('on', done > s.turn); } });
  svg.querySelectorAll('.hop').forEach((h, i) => { const q = clip(draw*16 - i); h.style.strokeDashoffset = 1-q; h.style.opacity = q ? .5*clip(1 - m*3) : 0; });
  L.jobs.forEach(({t, d, w, x, y, last}, j) => { const Y = L.y0 + j*L.dy, k = ease(clip(m*1.32 - j/JOBS.length*.32));
    t.style.opacity = clip(Math.abs(k*2 - 1)*1.6 - .6); t.setAttribute('x', mix(x, L.g, k)); t.setAttribute('y', mix(y, L.tiny ? Y - 3 : Y + 6, k));
    d.setAttribute('x', L.tiny ? L.g : L.g + w + 6); d.setAttribute('y', L.tiny ? Y + 15 : Y + 6); d.style.opacity = clip(done - last); });
  $('me').setAttribute('transform', `translate(${Me})`); $('cl').setAttribute('transform', `translate(${Cl}) scale(${clip(e*2.2 - .5)})`);
  $('n').textContent = done ? `${Math.min(STEPS, Math.floor(done))} steps` : '';
  const room = [Cl[0] - L.R, Cl[1] - L.R, 2*L.R, 2*L.R].map((v, i) => mix(v, L.box[i], ease(g)));
  ['x', 'y', 'width', 'height'].forEach((a, i) => $('room').setAttribute(a, room[i])); $('room').setAttribute('rx', mix(L.R, 14, g)); $('room').style.opacity = m === 1 ? 1 : 0;
  svg.style.setProperty('--g', clip(g*1.6 - .3)*100 + '%');
  const o = $('out'), n = $('in');
  if (L.tiny) { const t = L.Me[1] + L.r + 5, u = L.box[1] - 5; o.setAttribute('d', `M${L.Me[0]-6} ${t}V${u}`); n.setAttribute('d', `M${L.Me[0]+6} ${u}V${t}`); }
  else { const t = L.Me[0] + L.r + 4, u = L.box[0] - 4, y = L.Me[1]; o.setAttribute('d', `M${t} ${y-6}H${u}`); n.setAttribute('d', `M${u} ${y+6}H${t}`); }
  o.style.opacity = clip(e*3 - 2); n.style.strokeDashoffset = 1-home; n.style.opacity = home ? 1 : 0; $('cap').style.opacity = home;
}
function tween(ms, fn, then) {
  cancelAnimationFrame(frame);
  if (calm) { fn(1); then?.(); return; }
  const t0 = performance.now();
  (function f() { const t = clip((performance.now() - t0)/ms); fn(t); t < 1 ? frame = requestAnimationFrame(f) : then?.(); })();
}
function words() {
  $('t').textContent = straight ? 'Same episode, untangled' : 'One episode, the old way';
  $('s').textContent = straight ? 'I built a system where Claude does the steps.' : 'About 20 steps, all through me.';
  $('b').textContent = straight ? 'See how it works' : 'Untangle an episode'; $('old').hidden = !straight;
}
function tangle(then) { straight = false; words(); tween(2600, t => paint(1 - (1-t)**1.6, 0, 0, 0), then); }
function comb() { clearTimeout(idle); straight = true; words(); tween(1800, t => paint(1, t, 0, 0), () => tween(650, t => paint(1, 1, t, 0), () => tween(4000, t => paint(1, 1, 1, t*(STEPS + 1))))); }
$('b').onclick = () => {
  if (straight) return $('go').scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
  comb(); if (!split.matches) $('pic').scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
};
$('old').onclick = () => { tangle(); $('b').focus({preventScroll: true}); };

let was = innerWidth;
addEventListener('resize', () => { if (was === innerWidth) return; was = innerWidth; cancelAnimationFrame(frame); setup(); paint(1, +straight, +straight, straight ? STEPS + 1 : 0); });
// If nobody presses the button on a wide screen, the picture untangles by itself after a few seconds.
(document.fonts?.ready || Promise.resolve()).then(() => { setup(); paint(0, 0, 0, 0); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!straight) tangle(() => { if (!calm && split.matches) idle = setTimeout(comb, 5000); }); } }, {threshold: .3}).observe(svg); });
}
