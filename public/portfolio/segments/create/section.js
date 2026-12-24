// Three helpers that each work on their own. The show is made up.
(() => {
const root = document.getElementById('create');
const el = k => root.querySelector(`[data-cr="${k}"]`);
const all = s => [...root.querySelectorAll(s)];
const off = (node, on) => node.classList.toggle('off', on);
const hold = node => node.focus({preventScroll: true});

// ---- thumbnail: four stills, one goes in the Photoshop file ----
const stills = all('.cr-stills button'), thumb = el('thumb');
let chosen;
function pick(button, byItself) {
  if (chosen) return;
  chosen = button;
  button.classList.add('picked');
  const still = button.querySelector('svg').getBoundingClientRect(), figure = thumb.querySelector('svg');
  root.querySelectorAll('.cr-thumb use,.cr-to use').forEach(u => u.setAttribute('href', '#' + button.dataset.pose)); // the same photo goes out when it's published
  off(el('stills'), true); off(el('psd'), false); off(el('pick-again'), false);
  el('pick-say').textContent = 'Placed in the design';
  if (!byItself) hold(el('pick-again'));
  if (calm) return;
  const to = figure.getBoundingClientRect();
  figure.animate([{transform: `translate(${still.left + still.width / 2 - to.left - to.width / 2}px,${still.bottom - to.bottom}px) scale(${still.height / to.height})`}, {transform: 'none'}], {duration: 650, easing: 'cubic-bezier(.4,0,.1,1)'});
}
stills.forEach(b => { b.onclick = () => { alone(); pick(b); }; });
el('pick-again').onclick = () => {
  const last = chosen;
  if (!last) return;
  chosen = null; last.classList.remove('picked');
  off(el('stills'), false); off(el('psd'), true);
  el('pick-say').textContent = 'Click a photo';
  hold(last); off(el('pick-again'), true);
};

// ---- show notes: my draft first, one of Claude's lines on top if I want it ----
const options = all('.cr-options button');
let decided = false;
function decide(button, ignored) {
  decided = !!(button || ignored);
  options.forEach(o => o.setAttribute('aria-pressed', o === button));
  el('options').classList.toggle('no', !!ignored);
  el('opening').textContent = button ? button.querySelector('b').textContent : '';
  el('notes-say').textContent = button ? 'Added to my draft' : ignored ? 'My draft stays' : 'Click a line to add it';
  el('notes-do').textContent = decided ? 'Undo' : 'Ignore both';
}
options.forEach(o => { o.onclick = () => { alone(); decide(o.getAttribute('aria-pressed') === 'true' ? null : o); }; });
el('notes-do').onclick = () => { alone(); decide(null, !decided); };

// ---- publishing: one set of details fills in three places ----
const pub = el('pub'), places = all('.cr-to li'), go = el('pub-do');
let stop = () => {}, sent = false, sentAt = 0;
const mark = (place, on) => { place.classList.toggle('ok', on); place.querySelector('span').textContent = on ? 'Jan 12' : 'Empty'; };
function publish() {
  if (sent) return;
  sent = true; pub.classList.add('sent'); busy(go, true);
  el('pub-say').textContent = 'Filling them in';
  stop = play(root, [
    ...places.map((p, i) => [i ? 350 : 750, () => mark(p, true)]),
    [300, () => { sentAt = performance.now(); el('pub-say').textContent = 'Scheduled'; go.textContent = 'Do it again'; busy(go, false); }],
  ]);
}
go.onclick = () => {
  alone();
  if (isBusy(go)) return;
  if (!sent) return publish();
  if (performance.now() - sentAt < 600) return; // a click meant for the last step must not start it over
  empty(); publish();
};
function empty() {
  stop(); sent = false; pub.classList.remove('sent'); places.forEach(p => mark(p, false));
  el('pub-say').textContent = 'Everything is ready'; go.textContent = 'Publish it'; busy(go, false);
}

// Someone who only looks sees a pointer click through each helper once, so it is plain that they can be clicked. Any press ends that.
const row = root.querySelector('.cr-row'), hand = el('hand');
function reach(target) { // the pointer goes to something
  const a = row.getBoundingClientRect(), b = target.getBoundingClientRect();
  hand.style.transform = `translate(${b.left - a.left + b.width * .55}px,${b.top - a.top + b.height * .55}px)`;
}
const click = fn => () => { hand.classList.remove('down'); hand.offsetWidth; hand.classList.add('down'); fn(); };
let stopShow = () => {};
const quit = unattended(root, row, 900, () => {
  const steps = [[stills[2], () => pick(stills[2], true)], [options[0], () => decide(options[0])], [go, publish]];
  reach(row); hand.classList.add('on');
  stopShow = play(root, [...steps.flatMap(([target, fn]) => [[250, () => reach(target)], [700, click(fn)]]), [500, () => hand.classList.remove('on')], [1500, turn]]);
});
function turn() { shown(root); all('.try').forEach(t => t.classList.add('nudge')); }
whenOnStage(root, row, () => {});
// 'Click to try' does the next thing: another photo, the other line, or publish
const TRY = {
  pick: () => { const next = stills[(stills.indexOf(chosen) + 1) % stills.length]; if (chosen) { chosen.classList.remove('picked'); chosen = null; } pick(next, true); },
  notes: () => decide(options.find(o => o.getAttribute('aria-pressed') !== 'true')),
  pub: () => { if (!isBusy(go)) { empty(); publish(); } },
};
all('.try').forEach(t => { t.onclick = () => { alone(); TRY[t.dataset.try](); }; });
function alone() { quit(); stopShow(); hand.classList.remove('on'); shown(root); }
})();
