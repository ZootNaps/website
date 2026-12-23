// Copies the finished portfolio page into public/portfolio, where it is served at /portfolio.
// The page is written in the zootnaps-site repo; don't edit the copy here.
// Run from this repo: node scripts/update-portfolio.mjs [path to the zootnaps-site checkout]
import fs from 'node:fs';
import path from 'node:path';

const from = path.resolve(process.argv[2] || '../zootnaps-polish', 'site');
const to = path.resolve(import.meta.dirname, '../public/portfolio');
if (!fs.existsSync(path.join(from, 'index.html'))) throw new Error(`No portfolio page in ${from}. Pass the path to the zootnaps-site checkout.`);

fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true, filter: f => path.basename(f) !== '.DS_Store' && path.basename(f) !== 'options.html' });

// /portfolio has no trailing slash, so the page's own files need their full path.
const page = path.join(to, 'index.html');
const html = fs.readFileSync(page, 'utf8')
  .replace(/(<(?:script|link|img)\b[^>]*?\b(?:src|href)=")(?!https?:|data:|\/|#)/g, '$1/portfolio/')
  .replaceAll('https://zootnaps.com/og.png', 'https://southlamarstudios.com/portfolio/og.png')
  .replaceAll('https://zootnaps.com/', 'https://southlamarstudios.com/portfolio');
fs.writeFileSync(page, html);

const missing = [...html.matchAll(/(?:src|href)="\/portfolio\/([^"]+)"/g)].map(m => m[1]).filter(f => !fs.existsSync(path.join(to, f)));
if (missing.length) throw new Error(`The page asks for files that weren't copied: ${missing.join(', ')}`);
console.log(`Portfolio updated from ${from}`);
