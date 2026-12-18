import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allDrills, modules } from '@algokivu/game/atelier-catalogue';
import { execute, check, fill, holes } from '@algokivu/game/atelier-engine';

test('tous les chapitres et toutes les solutions couvrent leurs cas de référence', () => {
  assert.equal(modules.length, 11);
  assert.equal(allDrills.length, 29);
  assert.equal(new Set(allDrills.map((x) => x.id)).size, allDrills.length);
  let count = 0;
  for (const d of allDrills) {
    assert.deepEqual(
      [...new Set(holes(d.code))],
      d.solution.map((_, i) => i),
      d.id,
    );
    for (const r of check(d, d.solution)) {
      assert.equal(
        r.ok,
        true,
        [d.id, JSON.stringify(r.input), r.error || JSON.stringify(r.out)].join(' : '),
      );
      count++;
    }
  }
  assert.equal(count, 90);
});
test('des écritures différentes donnant la bonne sortie réussissent', () => {
  const d = allDrills.find((d) => d.id === 'incremente');
  assert.ok(check(d, [' ( 1 + 2 ) + SCORE ']).every((x) => x.ok));
  assert.ok(check(d, ['5 + 3']).some((x) => !x.ok));
});
test('aucune réponse vide ni injection multiligne dans un trou', () => {
  assert.throws(() => fill('Écrire {{0}}', [' ']), /Complète/);
  assert.throws(() => fill('Écrire {{0}}', ['1\nÉcrire 2']), /sur une ligne/);
  assert.throws(() => execute('Écrire globalThis.document'), /inattendu/);
  assert.throws(() => execute('Écrire constructor()'), /inconnu/);
});
test('priorité, booléens et comparaisons', () => {
  assert.deepEqual(
    execute('Écrire 2 + 3 * 4\nÉcrire (2 + 3) * 4\nÉcrire NON Faux OU Faux\nÉcrire 2^3^2').out,
    [14, 20, true, 512],
  );
  assert.deepEqual(execute('Écrire Faux ET (1 / 0 = 0)').out, [false]);
  assert.throws(() => execute('Si 1 Alors\n Écrire 2\nFinSi'), /condition/);
});
test('trace et première branche', () => {
  const d = allDrills.find((d) => d.id === 'pas');
  const r = check(d, d.solution)[0];
  assert.deepEqual(r.out, [6]);
  assert.ok(r.trace.some((t) => t.vars.i === 4 && t.vars.total === 6));
  assert.deepEqual(
    execute('Tant que Faux Faire\n Écrire 1\nFinTantQue\nRépéter\n Écrire 2\nJusqu’à Vrai').out,
    [2],
  );
});
test('messages utiles pour la syntaxe, les indices et les boucles infinies', () => {
  assert.throws(() => execute('Pour i de 1 à 3 Faire\n Écrire i'), /Ligne 1.*finpour/i);
  assert.throws(() => execute('t ← [7]\nÉcrire t[1]'), /Ligne 2.*Indice hors/);
  assert.throws(() => execute('Tant que Vrai Faire\nFinTantQue'), /arrêtée/);
  assert.throws(() => execute('Lire x'), /manque une valeur/);
  assert.throws(() => execute('Écrire [[1]]'), /tableau simple/);
});
test('fonctions et procédures séparées', () => {
  assert.deepEqual(
    execute('Fonction double(x)\n Retourner x * 2\nFinFonction\nÉcrire double(5)').out,
    [10],
  );
  assert.throws(
    () => execute('Fonction n()\n Écrire 1\nFinFonction\nÉcrire n()'),
    /doit retourner/,
  );
  assert.deepEqual(
    execute('Procédure message(x)\n Écrire x\nFinProcédure\nAppeler message("A")').out,
    ['A'],
  );
});
