// Monday's report. The show and every figure are made up.
{
const root = document.getElementById('report'), $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)];
const stage = $('.rp-stage'), page = $('.rp-page'), run = $('.rp-run'), status = $('.rp-status');

// How many people are still watching: [minute, percent]. Averages over the episode: 58 and 49, as the report says.
const LENGTH = 32 + 3 / 60, MOMENT = 24 + 31 / 60;
const THIS = [[0, 100], [.8, 87], [2, 80], [5, 70], [10, 60.4], [16, 53.2], [19.5, 51], [22, 50.9], [MOMENT, 54], [27, 52], [29.5, 45.5], [LENGTH, 36]];
const USUAL = [[0, 100], [.8, 85], [2, 77], [5, 65.3], [10, 54.2], [16, 45.4], [20, 41.4], [MOMENT, 38], [29, 32], [LENGTH, 24]];

// A smooth line through the points that never overshoots them.
const curve = pts => {
  const slope = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (p[0] - pts[i][0]));
  const lean = pts.map((_, i) => { const a = slope[i - 1] ?? slope[i], b = slope[i] ?? a; return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  return m => {
    const i = Math.max(0, pts.findLastIndex((p, k) => k < pts.length - 1 && p[0] <= m)), w = pts[i + 1][0] - pts[i][0], u = (m - pts[i][0]) / w;
    return pts[i][1] * (1 + 2 * u) * (1 - u) ** 2 + lean[i] * w * u * (1 - u) ** 2 + pts[i + 1][1] * u * u * (3 - 2 * u) + lean[i + 1] * w * u * u * (u - 1);
  };
};
const draw = pts => { const at = curve(pts); return Array.from({length: 201}, (_, i) => `${i * 5} ${(100 - at(i / 200 * LENGTH)).toFixed(2)}`); };
const now = draw(THIS), usual = draw(USUAL);
$('.rp-this').setAttribute('d', 'M' + now.join('L'));
$('.rp-usual').setAttribute('d', 'M' + usual.join('L'));
$('.rp-gap').setAttribute('d', 'M' + now.join('L') + 'L' + [...usual].reverse().join('L') + 'Z');
$('.rp-chart').style.setProperty('--at', MOMENT / LENGTH * 100 + '%');
$('.rp-end-this').style.top = 100 - THIS.at(-1)[1] + '%';
$('.rp-end-usual').style.top = 100 - USUAL.at(-1)[1] + '%';

// The wall of numbers. Three of them are the ones the report needs: [platform, place in the row, figure].
const PLATFORMS = ['Podcast platform', 'YouTube', 'Spotify', 'Apple Podcasts'], KEEP = [[0, 1, '9,840'], [1, 2, '58%'], [2, 3, '312']];
let seed = 7;
const rnd = n => (seed = seed * 16807 % 2147483647) % n;
const junk = () => [() => (1000 + rnd(8800)).toLocaleString('en-US'), () => 100 + rnd(890), () => rnd(99) + '.' + rnd(10) + '%', () => rnd(31) + ':' + String(rnd(60)).padStart(2, '0')][rnd(4)]();
$('.rp-raw').innerHTML = PLATFORMS.map((name, r) => `<div><b>${name}</b><p>${Array.from({length: 40}, (_, c) => { const k = KEEP.findIndex(f => f[0] === r && f[1] === c); return k < 0 ? `<span>${junk()}</span>` : `<span data-k="${k}">${KEEP[k][2]}</span>`; }).join('')}</p></div>`).join('');
$('.rp-found').innerHTML = KEEP.map(f => `<span hidden>${f[2]}</span>`).join('');
const from = KEEP.map((_, k) => $(`[data-k="${k}"]`)), to = $$('.rp-three b'), found = $$('.rp-found span');

// Seconds. Every frame is drawn from the time alone, and measured fresh, so resizing mid-run is safe.
const SWEEP = 2.2, GLIDE = .8, ANSWER = 2.5, END = 3.3;
const span = (t, a, len) => Math.min(1, Math.max(0, (t - a) / len)), smooth = p => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p;
const still = matchMedia('(prefers-reduced-motion:reduce)');

const paint = t => {
  const x = span(t, 0, SWEEP), box = page.getBoundingClientRect(), done = t >= ANSWER, working = t > 0 && t < END;
  page.style.setProperty('--x', x * 100 + '%');
  stage.classList.toggle('run', t > 0 && x < 1); stage.classList.toggle('done', done);
  found.forEach((el, k) => { // the playhead picks the figure out of the wall and it goes to its place in the report
    const a = from[k].getBoundingClientRect(), b = to[k].getBoundingClientRect(), p = span(t, (a.left - box.left) / box.width * SWEEP, GLIDE), e = smooth(p), size = mix(.45, 1, e);
    el.hidden = p <= 0 || p >= 1; to[k].classList.toggle('away', p < 1);
    el.style.transform = `translate(${mix(a.left, b.left, e) - box.left}px,${mix(a.top + 3, b.top, e) - box.top}px) scale(${size})`;
  });
  run.setAttribute('aria-disabled', working);
  const label = working ? 'Reading' : done ? 'Play it again' : 'Get the report';
  if (run.textContent !== label) run.textContent = label;
  const say = done ? 'The report is ready. Better than usual. People stayed for Dana’s answer.' : '';
  if (status.textContent !== say) status.textContent = say;
};

const alone = unattended(root, stage, 1600, () => run.onclick());
run.onclick = () => {
  if (run.getAttribute('aria-disabled') === 'true') return;
  alone();
  if (still.matches) return paint(END);
  ticking(root, ms => { const t = Math.min(END, Math.max(.001, ms / 1000)); paint(t); if (t >= END) shown(root); return t >= END; });
};
paint(still.matches ? END : 0);
}
