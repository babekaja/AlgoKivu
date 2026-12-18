import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const output = new URL('../apps/mobile/dist/', import.meta.url);
const { fileMetadata } = JSON.parse(await readFile(new URL('metadata.json', output), 'utf8'));

for (const target of ['android', 'ios']) {
  const { bundle, assets } = fileMetadata[target];
  const bundleSize = (await stat(new URL(bundle, output))).size;
  assert.ok(bundle.endsWith('.hbc') && bundleSize > 10_000, target + ': bundle Hermes absent');
  for (const { path } of assets) {
    assert.ok((await stat(new URL(path, output))).size > 0, target + ': fichier vide ' + path);
  }
  assert.ok(
    assets.some((asset) => asset.ext === 'webp'),
    target + ': illustrations absentes',
  );
  assert.ok(
    assets.some((asset) => asset.ext === 'mp3'),
    target + ': audios absents',
  );
  console.log(target + ': ' + bundleSize + ' octets de code, ' + assets.length + ' ressources.');
}
