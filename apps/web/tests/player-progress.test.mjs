import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import {
  awardExercise,
  awardReview,
  avatars,
  loadPlayers,
  newPlayer,
  periodStart,
  pointsFor,
  rankPlayers,
  sanitizeAtelier,
  learningStreak,
} from '@algokivu/game/player-progress';
import { friendlyCount, promptFor } from '@algokivu/game/friendly-prompts';
import { allDrills } from '@algokivu/game/atelier-catalogue';
import { noviceDrills } from '@algokivu/game/novices-drills';
const today = new Date(2026, 11, 18, 12);

test('les anciens XP restent au total sans inventer leur date, ni créer de profil fictif', () => {
  assert.equal(loadPlayers(null).players.length, 0);
  const g = loadPlayers(
    null,
    {
      name: 'Barnabé',
      introduced: true,
      completed: { bases: { day: '2026-12-18', score: 100, xp: 60 } },
    },
    {
      done: { premier: { xp: 15 } },
      review: { 'bases:0': true },
      drafts: { incremente: ['score+3'] },
    },
  );
  const p = g.players[0];
  assert.equal(p.name, 'Barnabé');
  assert.equal(pointsFor(p, 'all', today), 75);
  assert.equal(pointsFor(p, 'week', today), 60);
  assert.equal(p.atelier.done.premier.day, null);
  assert.deepEqual(p.atelier.drafts.incremente, ['score+3']);
  assert.equal(p.atelier.review['bases:0'], true);
  assert.equal(p.atelier.reviewAwards['bases:0'], undefined);
});
test('profils indépendants, noms nettoyés et dix personnages valides', () => {
  assert.equal(avatars.length, 10);
  assert.equal(newPlayer('invalid!', 'Amina', 'amina26'), null);
  assert.equal(newPlayer('alice', 'A', 'amina26'), null);
  const a = newPlayer('alpha', '  Amina ', 'amina26'),
    b = newPlayer('beta', 'Kito', 'kito');
  a.atelier = awardExercise(a.atelier, 'seuil', today).atelier;
  const stored = loadPlayers({ version: 2, players: [a, b], active: b.id });
  assert.equal(stored.active, 'beta');
  assert.equal(stored.players[0].name, 'Amina');
  assert.equal(pointsFor(stored.players[0]), 15);
  assert.equal(pointsFor(stored.players[1]), 0);
});
test('XP uniques et correction révélée sans gain, par activité', () => {
  let a = sanitizeAtelier({ revealed: { premier: true }, reviewRevealed: { 'bases:0': true } });
  a = awardExercise(a, 'premier', today).atelier;
  a = awardExercise(a, 'incremente', today).atelier;
  assert.equal(a.done.premier.xp, 0);
  assert.equal(a.done.incremente.xp, 15);
  assert.equal(awardExercise(a, 'incremente', today).earned, 0);
  a = awardReview(a, 'bases:0', today).atelier;
  a = awardReview(a, 'bases:1', today).atelier;
  assert.equal(a.reviewAwards['bases:0'].xp, 0);
  assert.equal(a.reviewAwards['bases:1'].xp, 3);
  assert.equal(awardReview(a, 'bases:1', today).earned, 0);
});
test('classement période locale, égalités et pas de points fictifs', () => {
  const a = newPlayer('a', 'Amina', 'amina26'),
    b = newPlayer('b', 'Kito', 'kito'),
    empty = newPlayer('c', 'Safi', 'safi');
  a.atelier = awardExercise(a.atelier, 'premier', new Date(2026, 11, 15, 12)).atelier;
  b.atelier = awardExercise(b.atelier, 'premier', new Date(2026, 11, 8, 12)).atelier;
  assert.equal(periodStart('week', today), '2026-12-14');
  assert.deepEqual(
    rankPlayers([a, b, empty], 'week', today).map((r) => [r.name, r.rank]),
    [['Amina', 1]],
  );
  assert.deepEqual(
    rankPlayers([a, b, empty], 'month', today).map((r) => r.rank),
    [1, 1],
  );
  assert.equal(learningStreak(a, today), 0);
  a.atelier = awardReview(a.atelier, 'bases:0', new Date(2026, 11, 17, 12)).atelier;
  assert.equal(learningStreak(a, today), 1);
});
test('44 consignes avec une situation et des étapes ; 50 illustrations ajoutées', async () => {
  assert.equal(friendlyCount, 44);
  for (const d of [...allDrills, ...noviceDrills]) {
    const p = promptFor(d.id);
    assert.ok(p?.context.length > 15, d.id);
    assert.ok(p.steps.length >= 2, d.id);
  }
  const files = await readdir(new URL('../../../packages/media/assets/', import.meta.url));
  assert.equal(files.filter((f) => /^(portrait|illustration)-.+\.webp$/.test(f)).length, 50);
});
