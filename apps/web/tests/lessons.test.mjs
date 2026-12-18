import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  blank,
  complete,
  dateKey,
  lessonById,
  lessons,
  move,
  normalize,
  rightOrder,
  steps,
  streak,
  xpFor,
} from '@algokivu/game/lessons';

test('huit leçons distinctes avec des exercices valides', () => {
  assert.equal(lessons.length, 8);
  assert.equal(Object.keys(lessonById).length, 8);
  for (const l of lessons) {
    assert.ok(l.steps.some((s) => s.type !== 'story'));
    for (const st of l.steps) {
      if (st.type === 'choice') assert.ok(st.options[st.answer] && st.explanation);
      if (st.type === 'order') {
        assert.equal(new Set(st.initial).size, st.items.length);
        assert.deepEqual([...st.initial].sort(), st.items.map((x) => x.id).sort());
        assert.equal(rightOrder(st.items, st.initial), false);
      }
    }
  }
});
test('les étapes glissent à la bonne place sans muter la liste', () => {
  const items = ['calc', 'print', 'read'];
  const sorted = move(items, 2, 0);
  assert.deepEqual(items, ['calc', 'print', 'read']);
  assert.deepEqual(sorted, ['read', 'calc', 'print']);
  assert.equal(rightOrder(steps, sorted), true);
  assert.strictEqual(move(items, -1, 2), items);
});
test('la progression donne des XP une seule fois par leçon', () => {
  const now = new Date(2026, 11, 18);
  const first = complete(blank, lessonById.bases, 3, 3, now);
  assert.equal(first.earned, 60);
  assert.equal(xpFor(first.state), 60);
  assert.equal(complete(first.state, lessonById.bases, 3, 3, now).earned, 0);
  assert.equal(first.state.completed.bases.day, '2026-12-18');
});
test('score partiel cohérent et aucune récompense fictive', () => {
  assert.equal(complete(blank, lessonById.bases, 1, 3).earned, 20);
  assert.equal(complete(blank, lessonById.bases, 0, 3).earned, 0);
});
test('les préférences et les leçons enregistrées sont normalisées', () => {
  const value = normalize({
    name: '  Amina ',
    preferences: { reduceMotion: true },
    completed: {
      bases: { day: '2026-12-18', xp: 999, score: 20 },
      wrong: { day: '2026-12-18', xp: 5 },
    },
  });
  assert.equal(value.name, 'Amina');
  assert.equal(value.preferences.reduceMotion, true);
  assert.equal(xpFor(value), 60);
  assert.equal(Object.keys(value.completed).length, 1);
  assert.equal(lessonById.toString, undefined);
});
test('la série quotidienne s’arrête sur un jour sans activité', () => {
  const today = new Date(2026, 11, 18);
  assert.equal(dateKey(today), '2026-12-18');
  assert.equal(
    streak(
      {
        bases: { day: '2026-12-17' },
        variables: { day: '2026-12-16' },
        defi: { day: '2026-12-14' },
      },
      today,
    ),
    2,
  );
  assert.equal(streak({}, today), 0);
});
