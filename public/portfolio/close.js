// The last picture: the visitor's own tangle, with nothing named yet.
{
const svg = $('yours'), C = [260, 150], N = 9, WAYS = [3, 2, 4, 2, 3, 3, 2, 4, 2];
const spots = WAYS.map((_, i) => { const a = -Math.PI/2 + .35 + i*Math.PI*2/N; return [C[0] + Math.cos(a)*225, C[1] + Math.sin(a)*118]; });
let n = 0;
const lines = spots.flatMap((s, i) => Array.from({length: WAYS[i]}, () => { const a = ++n*2.39996, k = 62 + n*47%100*.7, b = a + 2.1 + n%5*.35, f = v => v.toFixed(1);
  return `<path pathLength="1" style="--i:${n}" d="M${C}C${f(C[0] + Math.cos(a)*k*1.25)} ${f(C[1] + Math.sin(a)*k)} ${f(s[0] + Math.cos(b)*k*.8)} ${f(s[1] + Math.sin(b)*k*.5)} ${s.map(f)}"/>`; }));
svg.innerHTML = lines.join('') + spots.map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="5"/>`).join('') + `<circle cx="${C[0]}" cy="${C[1]}" r="40"/><text x="${C[0]}" y="${C[1] + 6}" text-anchor="middle">You</text>`;
if (!calm) { svg.classList.add('wait'); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); svg.classList.remove('wait'); } }, {threshold: .4}).observe(svg); }
}
