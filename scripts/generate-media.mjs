import { readFile, readdir, writeFile } from 'node:fs/promises';
const base = new URL('../packages/media/', import.meta.url);
const artwork = JSON.parse(await readFile(new URL('artwork.json', base), 'utf8'));
const images = new Set(await readdir(new URL('assets/', base)));
const voices = (await readdir(new URL('assets/feedback/', base)))
  .filter((name) => name.endsWith('.mp3'))
  .sort();
for (const name of Object.values(artwork)) {
  if (!images.has(name + '.webp')) throw new Error('Illustration absente : ' + name);
}
const req = (key, path) => '  ' + JSON.stringify(key) + ': require(' + JSON.stringify(path) + '),';
const source = [
  '// Produit par scripts/generate-media.mjs. Modifier artwork.json, pas ce fichier.',
  'exports.art = {',
  ...Object.entries(artwork).map(([key, name]) => req(key, './assets/' + name + '.webp')),
  '};',
  'exports.sounds = {',
  ...voices.map((name) => req(name.slice(0, -4), './assets/feedback/' + name)),
  '};',
  '',
].join('\n');
const file = new URL('native.cjs', base);
if (process.argv.includes('--check')) {
  if (source !== (await readFile(file, 'utf8'))) throw new Error('Catalogue natif à régénérer.');
} else await writeFile(file, source);
