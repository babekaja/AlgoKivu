import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execute, check, holes } from '@algokivu/game/atelier-engine';
import { noviceCore, noviceDrills } from '@algokivu/game/novices-drills';
import { revisionChapters, totalReviews, matchesTerm } from '@algokivu/game/novices-review';

test('les 13 sujets pratiques et les deux bonus réussissent 57 cas', () => {
  assert.equal(noviceCore.length, 13);
  assert.equal(noviceDrills.length, 15);
  assert.equal(new Set(noviceDrills.map((x) => x.id)).size, 15);
  let count = 0;
  for (const d of noviceDrills) {
    assert.deepEqual(
      [...new Set(holes(d.code))],
      d.solution.map((_, i) => i),
    );
    for (const r of check(d, d.solution)) {
      assert.equal(r.ok, true, d.id + ' / ' + (r.error ?? JSON.stringify(r.out)));
      count++;
    }
  }
  assert.equal(count, 57);
});
test('42 phrases dans six sections, tolérance des accents et équivalences', () => {
  assert.equal(totalReviews, 42);
  assert.equal(revisionChapters.length, 6);
  for (const c of revisionChapters)
    for (const item of c.items) {
      assert.ok(matchesTerm(item, item.terms[0]), c.id);
      assert.ok(!matchesTerm(item, ''));
    }
  assert.equal(matchesTerm(revisionChapters[1].items[1], '  REEL  '), true);
  assert.equal(matchesTerm(revisionChapters[2].items[5], "n'est pas egal a"), true);
  assert.equal(matchesTerm(revisionChapters[1].items[1], 'entier'), false);
});
test('DIV, MOD et ≠ n’altèrent pas le calcul ordinaire', () => {
  assert.deepEqual(
    execute('Écrire 17 DIV 5\nÉcrire 17 MOD 5\nÉcrire 3 ≠ 4\nÉcrire -17 DIV 5\nÉcrire 17 / 5').out,
    [3, 2, true, -3, 3.4],
  );
  assert.throws(() => execute('Écrire 1 DIV 0'), /non nul/);
  assert.throws(() => execute('Écrire 5.5 DIV 2'), /deux entiers/);
});
test('Selon exécute une seule branche ou le repli Sinon', () => {
  const code =
    'Lire n\nSelon n Faire\nCas 2 :\n  Si n = 2 Alors\n    Écrire "OK"\n  Sinon\n    Écrire "jamais"\n  FinSi\nCas 3 :\n  Écrire 3\nSinon :\n  Écrire "Autre"\nFinSelon';
  assert.deepEqual(execute(code, [2]).out, ['OK']);
  assert.deepEqual(execute(code, [3]).out, [3]);
  assert.deepEqual(execute(code, [9]).out, ['Autre']);
});
test('une constante ne peut être modifiée par affectation, lecture ou boucle', () => {
  assert.deepEqual(execute('Constante t ← 3\nÉcrire t + 1').out, [4]);
  for (const tail of ['t ← 2', 'Lire t', 'Pour t de 1 à 2 Faire\nFinPour', 'Constante t ← 9']) {
    assert.throws(() => execute('Constante t ← 3\n' + tail, [5]), /modifier la constante t/);
  }
});
test('les cas limites distinguent un programme incomplet ou erroné', () => {
  const get = (id) => noviceDrills.find((x) => x.id === 'nov-' + id);
  assert.ok(check(get('operations'), ['a+b', 'a-b', 'a*b', 'Vrai', 'a/b']).some((r) => r.error));
  assert.ok(
    check(get('sentinelle'), ['nombre<>0', 'total+nombre', 'total ← total']).some((r) =>
      r.error?.includes('arrêtée'),
    ),
  );
  assert.ok(check(get('fibonacci'), ['n', 'a + b', 'suivant', 'a']).some((r) => !r.ok));
});
