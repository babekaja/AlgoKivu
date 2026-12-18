import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { allDrills } from '@algokivu/game/atelier-catalogue';
import { normalizeFeedback, feedbackClip, vibrationPatterns } from '@algokivu/game/feedback-policy';

test('préférences indépendantes, même avec une ancienne préférence vocale', () => {
  assert.deepEqual(normalizeFeedback(null), { sounds: true, voice: true, haptics: true });
  assert.deepEqual(normalizeFeedback({ sounds: false, voice: true, haptics: false }), {
    sounds: false,
    voice: true,
    haptics: false,
  });
});
test('vibrations distinctes, courtes et limitées', () => {
  assert.notDeepEqual(vibrationPatterns.retry, vibrationPatterns.finish);
  for (const pattern of Object.values(vibrationPatterns))
    assert.ok([pattern].flat().reduce((a, b) => a + b, 0) <= 150);
});
test('deux enregistrements humains, neuf aides écrites disponibles', async () => {
  const texts = JSON.parse(
    await readFile(
      new URL('../../../packages/game/src/feedback-explanations.json', import.meta.url),
      'utf8',
    ),
  );
  assert.equal(Object.keys(texts).length, 9);
  for (const id of Object.keys(texts)) assert.ok(allDrills.some((d) => d.id === id));
  const dir = new URL('../../../packages/media/assets/feedback/', import.meta.url);
  assert.deepEqual((await readdir(dir)).sort(), [
    'correct.mp3',
    'finish.mp3',
    'human-bravo.mp3',
    'human-encore.mp3',
    'retry.mp3',
  ]);
  for (const key of ['correct', 'retry', 'finish']) {
    const bytes = await readFile(new URL(key + '.mp3', dir));
    assert.ok(bytes.length > 1000);
    assert.ok(bytes.subarray(0, 3).toString() === 'ID3' || bytes[0] === 255, key);
  }
});

test('les enregistrements ont priorité sans mixage et le silence reste possible', () => {
  assert.equal(feedbackClip('retry', normalizeFeedback()), 'human-encore');
  assert.equal(feedbackClip('finish', normalizeFeedback()), 'human-bravo');
  assert.equal(feedbackClip('retry', normalizeFeedback({ voice: false })), 'retry');
  assert.equal(
    feedbackClip('retry', normalizeFeedback({ voice: true, sounds: false })),
    'human-encore',
  );
  assert.equal(feedbackClip('correct', normalizeFeedback({ voice: false, sounds: false })), null);
  assert.equal(feedbackClip('constructor', normalizeFeedback()), null);
});
