import { chromium as pw } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { allDrills } from '@algokivu/game/atelier-catalogue';
import { noviceDrills } from '@algokivu/game/novices-drills';

const root = pathToFileURL(resolve('dist/offline/AlgoKivu.html')).href;
const b = await pw.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  headless: true,
});
await mkdir('qa-screens', { recursive: true });
const results = [];
try {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [667, 375],
    [768, 1024],
    [1440, 900],
  ]) {
    const ctx = await b.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 1,
      isMobile: w < 700,
      hasTouch: w < 1000,
      offline: true,
      reducedMotion: 'reduce',
    });
    const p = await ctx.newPage(),
      errors = [],
      net = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (/^http/.test(r.url())) net.push(r.url());
    });
    const button = (n) => p.getByRole('button', { name: n, exact: true });
    const heading = (n) => p.getByRole('heading', { name: n, exact: true }).first();
    const goto = async (path, title) => {
      await p.goto(root + '#/' + path);
      if (title) await heading(title).waitFor();
    };
    const fits = async (label) => {
      const x = await p.evaluate(() => {
        const doc = document.documentElement;
        return {
          w: doc.clientWidth,
          sw: doc.scrollWidth,
          b: document.body.scrollWidth,
          clips: [...document.querySelectorAll('main button,main input,main h1')]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return r.width && r.height && (r.x < -1 || r.right > doc.clientWidth + 1);
            })
            .map((e) => e.innerText || e.getAttribute('aria-label') || e.tagName),
        };
      });
      assert.equal(x.w, w, label);
      assert.ok(
        x.sw <= w + 1 && x.b <= w + 1 && x.clips.length === 0,
        label + ': ' + JSON.stringify(x),
      );
    };
    await goto('accueil', 'Apprends à penser comme un programmeur.');
    await fits('onboarding 1');
    await button('Suivant').click();
    await heading('Le code prend vie.').waitFor();
    await fits('onboarding 2');
    await button('Suivant').click();
    await heading('Chaque essai compte.').waitFor();
    await fits('onboarding 3');
    await button('Suivant').click();
    await heading('Comment t’appelles-tu ?').waitFor();
    await button('Suivant').click();
    await p
      .getByRole('alert')
      .getByText(/deux caractères/)
      .waitFor();
    await p
      .getByLabel('Ton prénom', { exact: true })
      .fill(w === 320 ? 'AlexandrieVanDenBossche' : 'Amina');
    await fits('onboarding 4');
    await button('Suivant').click();
    await heading('Choisis ton personnage').waitFor();
    await fits('onboarding avatars');
    assert.equal(await p.getByRole('radio').count(), 10);
    await button('Entrer dans le jeu').click();
    await p
      .getByRole('alert')
      .getByText(/Choisis le personnage/)
      .waitFor();
    await p.getByRole('radio', { name: 'Amina', exact: true }).check();
    if ([320, 1440].includes(w)) await p.screenshot({ path: 'qa-screens/avatar-' + w + '.png' });
    await button('Entrer dans le jeu').click();
    await heading('Ton parcours').waitFor();
    await fits('home');
    await goto('atelier/premier', 'Ton premier programme');
    await p.getByRole('heading', { name: 'Ce que ton code doit faire' }).waitFor();
    await fits('exercice');
    const blank = p.getByRole('textbox', { name: /Trou 1/ });
    const run = () => button('Exécuter et vérifier').click();
    await blank.fill('"Bonjour"');
    await run();
    await p.getByText(/Pas encore.*Compare/).waitFor();
    await blank.fill('"Bonjour Bukavu"');
    await run();
    await p.getByText('Tous les cas passent ! +15 XP.', { exact: true }).waitFor();
    await run();
    await p.getByText('Tous les cas passent !', { exact: true }).waitFor();
    await goto('revision/bases', 'Les bases');
    await p.getByRole('textbox', { name: 'Mot manquant' }).fill('résoudre');
    await button('Vérifier').click();
    await p.getByText(/Bonne réponse ! \+3 XP/).waitFor();
    await goto('defis', 'Classement');
    await p.getByText('Ton rang : 1', { exact: true }).waitFor();
    await fits('classement');
    await goto('profil', 'Mon profil');
    await p.getByText('18 XP', { exact: true }).first().waitFor();
    await fits('profil');
    await button('Créer un autre profil').click();
    await heading('Comment t’appelles-tu ?').waitFor();
    await p.getByLabel('Ton prénom', { exact: true }).fill('Kito');
    await button('Suivant').click();
    await p.getByRole('radio', { name: 'Kito', exact: true }).check();
    await button('Entrer dans le jeu').click();
    await heading('Ton parcours').waitFor();
    await p.getByText('0 XP', { exact: true }).waitFor();
    await goto('atelier/premier', 'Ton premier programme');
    assert.equal(await p.getByRole('textbox', { name: /Trou 1/ }).inputValue(), '');
    await p.getByRole('textbox', { name: /Trou 1/ }).fill('"Bonjour Bukavu"');
    await run();
    await p.getByText('Tous les cas passent ! +15 XP.', { exact: true }).waitFor();
    await goto('defis', 'Classement');
    await p.getByText('Ton rang : 2', { exact: true }).waitFor();
    await fits('classement à 2');
    if ([390, 1440].includes(w)) await p.screenshot({ path: 'qa-screens/ranking-' + w + '.png' });
    await goto('profil', 'Mon profil');
    await p.getByText('15 XP', { exact: true }).first().waitFor();
    const first = p.locator('.profile-users button').first();
    await first.click();
    await p.getByText('18 XP', { exact: true }).first().waitFor();
    await p.reload();
    await heading('Mon profil').waitFor();
    await p.getByText('18 XP', { exact: true }).first().waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(net, []);
    results.push({ width: w, height: h, profiles: 2, firstXp: 18, secondXp: 15, reload: true });
    if (w === 320 || w === 1440) {
      for (const d of [...allDrills, ...noviceDrills]) {
        await goto('atelier/' + d.id, d.title);
        const fields = p.getByRole('textbox', { name: /Trou \d+/ });
        assert.equal(await fields.count(), d.solution.length, d.id);
        await p.getByRole('heading', { name: 'Ce que ton code doit faire' }).waitFor();
        await fits(d.id);
      }
      results.at(-1).guidedExercises = 44;
    }
    await ctx.close();
    console.log(JSON.stringify(results.at(-1)));
  }
} finally {
  await writeFile('qa-screens/profiles-results.json', JSON.stringify(results, null, 2));
  await b.close();
}
