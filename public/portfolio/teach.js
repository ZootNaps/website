// How I work: a line of four steps that ends in teaching. The people I teach turn yellow and build tools of their own.
{
const web = $('web'), slim = matchMedia('(max-width:820px)'), me = [832, 168];
const FIRST = [[925, 50], [980, 100], [1000, 158], [968, 216]], NEXT = [[[1030, 16], [1062, 48]], [[1105, 74], [1122, 108]], [[1140, 136], [1140, 172]], [[1100, 200], [1078, 238]]];
const link = (a, b) => { const x = (a[0] + b[0])/2; return `<path d="M${a}C${x} ${a[1]} ${x} ${b[1]} ${b}"/>`; }, dot = (p, r, c = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" class="${c}"/>`;
const crop = () => web.setAttribute('viewBox', slim.matches ? '795 0 360 250' : '0 0 1200 250');
crop(); slim.onchange = crop;
web.innerHTML = `<g class="line"><path d="M8 ${me[1]}H${me[0]}"/>${[8, 208, 408, 608].map(x => dot([x, me[1]], 8, 'on')).join('')}</g>` + FIRST.map(p => link(me, p)).join('')
  + NEXT.map((g, i) => `<g class="later">${g.map(p => link(FIRST[i], p) + dot(p, 9)).join('')}</g>`).join('') + FIRST.map(p => dot(p, 15, 'peer')).join('') + dot(me, 34, 'on') + `<text x="${me[0]}" y="${me[1] + 6}" text-anchor="middle">Me</text>`;
const later = [...web.querySelectorAll('.later')], peers = [...web.querySelectorAll('.peer')];
if (calm) peers.forEach(p => p.classList.add('on'));
else {
  web.classList.add('wait');
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect();
    play(FIRST.map((_, i) => [i ? 450 : 900, () => { peers[i].classList.add('on'); later[i].classList.add('go'); }])); }, {threshold: .6}).observe(web);
}
}
