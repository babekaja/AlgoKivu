import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const root = resolve('dist/client');
let html = await readFile(resolve(root, 'index.html'), 'utf8');
const style = html.match(/<link rel="stylesheet"[^>]*?href="([^"]+)"[^>]*>/);
const script = html.match(/<script type="module"[^>]*?src="([^"]+)"[^>]*><\/script>/);
if (!style || !script) throw new Error('Build Vite introuvable : lancez npm run build.');
const cssFile = resolve(root, style[1]);
let css = await readFile(cssFile, 'utf8');
for (const m of [...css.matchAll(/url\(["']?([^)'"]+)["']?\)/g)]) {
  if (m[1].startsWith('data:')) continue;
  if (!m[1].endsWith('.woff2')) throw new Error('Ressource CSS inattendue ' + m[1]);
  const b64 = (await readFile(resolve(dirname(cssFile), m[1]))).toString('base64');
  css = css.replace(m[0], `url(data:font/woff2;base64,${b64})`);
}
const js = (await readFile(resolve(root, script[1]), 'utf8')).replace(/<\/script/gi, '<\\/script');
html = html
  .replace(style[0], () => `<style>${css}</style>`)
  .replace(script[0], '')
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
await mkdir('dist/offline', { recursive: true });
await writeFile('dist/offline/AlgoKivu.html', html);
console.log('Version autonome : dist/offline/AlgoKivu.html');
