import { chromium as pw } from 'playwright';
import { lessons } from '@algokivu/game/lessons';
import { allDrills } from '@algokivu/game/atelier-catalogue';
import { noviceDrills } from '@algokivu/game/novices-drills';
import { revisionChapters } from '@algokivu/game/novices-review';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFile, mkdir } from 'node:fs/promises';
const b = await pw.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  headless: true,
});
const target = pathToFileURL(resolve('dist/offline/AlgoKivu.html')).href;
const sizes = process.env.QA_SIZES?.split(',').map((s) => s.split('x').map(Number)) || [
  [320, 568],
  [390, 844],
  [667, 375],
  [768, 1024],
  [1024, 768],
  [1440, 900],
];
const problems = [],
  data = [];
await mkdir('qa-screens', { recursive: true });
try {
  for (const [width, height] of sizes) {
    const context = await b.newContext({
      viewport: { width, height },
      isMobile: width < 700,
      hasTouch: width < 1000,
      deviceScaleFactor: 1,
      offline: true,
      reducedMotion: 'reduce',
    });
    const p = await context.newPage();
    p.setDefaultTimeout(5000);
    const runtime = [];
    p.on('pageerror', (e) => runtime.push(e.message));
    let count = 0;
    const btn = (name) => p.getByRole('button', { name, exact: true });
    const route = async (path, heading) => {
      await p.goto(target + '#/' + path);
      if (heading) await p.getByRole('heading', { name: heading, exact: true }).first().waitFor();
      else await p.locator('main').waitFor();
    };
    const check = async (label) => {
      count++;
      const info = await p.evaluate(() => {
        const w = document.documentElement.clientWidth;
        const pageWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
        const issues = [];
        for (const x of document.querySelectorAll(
          'main button,main input,main a,main h1,main h2,main .at-line,main .nov-question,main .coach p',
        )) {
          const r = x.getBoundingClientRect();
          if (!r.width || !r.height || getComputedStyle(x).visibility === 'hidden') continue;
          if (r.left < -0.95 || r.right > w + 1.05)
            issues.push(
              (x.getAttribute('aria-label') || x.innerText || x.tagName).trim().slice(0, 62) +
                ' (' +
                r.left.toFixed(1) +
                ' → ' +
                r.right.toFixed(1) +
                ')',
            );
          if (x.classList.contains('at-line') && x.scrollWidth > x.clientWidth + 1)
            issues.push('ligne de code déborde');
        }
        return { w, pageWidth, issues };
      });
      if (info.w !== width || info.pageWidth > width + 1 || info.issues.length) {
        problems.push({ width, height, label, ...info });
      }
    };
    await route('accueil', 'Apprends à penser comme un programmeur.');
    await check('Présentation 1');
    await btn('Suivant').click();
    await check('Présentation 2');
    await btn('Suivant').click();
    await check('Présentation 3');
    await btn('Suivant').click();
    await p.getByLabel('Ton prénom', { exact: true }).fill('Amina');
    await check('Choix du prénom');
    await btn('Suivant').click();
    await p.getByRole('radio', { name: 'Amina', exact: true }).check();
    await check('Choix du personnage');
    await btn('Entrer dans le jeu').click();
    await p.getByRole('heading', { name: 'Ton parcours' }).waitFor();
    await check('Parcours');
    await route('defis', 'Classement');
    await check('Classement semaine');
    await btn('Mois').click();
    await check('Classement mois');
    await route('profil', 'Mon profil');
    await p.getByLabel('Ton prénom').fill('AlexandrieVanDenBossche');
    await btn('Enregistrer').click();
    await check('Profil avec prénom long');
    await btn('Réinitialiser ma progression').click();
    await check('Confirmation de réinitialisation');
    await btn('Annuler').click();
    await route('atelier', 'Atelier de code');
    await check('Atelier de code');
    await route('novices', 'Cahier des novices');
    await check('Cahier des novices');
    if ([320, 768, 1440].includes(width))
      await p.screenshot({ path: 'qa-screens/cahier-' + width + '.png', fullPage: false });
    for (const lesson of lessons) {
      await route('lecon/' + lesson.id);
      for (let i = 0; i < lesson.steps.length; i++) {
        const s = lesson.steps[i];
        await p
          .locator('.step-pill')
          .filter({ hasText: new RegExp('^' + (i + 1) + '/' + lesson.steps.length + '$') })
          .waitFor();
        await check('Leçon ' + lesson.id + ' étape ' + (i + 1));
        if (s.type === 'story') {
          await btn('Suivant').click();
          continue;
        }
        if (s.type === 'order') {
          for (let j = 0; j < s.items.length; j++) {
            const text = s.items[j].text;
            const pos = (await p.locator('.sort-tile strong').allTextContents()).indexOf(text);
            for (let k = j; k < pos; k++) await btn('Monter : ' + text).click();
          }
        } else await p.getByRole('radio').nth(s.answer).check();
        await btn('Vérifier').click();
        await p.getByText('Bonne réponse !', { exact: true }).waitFor();
        await check('Leçon ' + lesson.id + ' correction ' + (i + 1));
        await btn('Continuer').click();
      }
      await p.locator('.results').waitFor();
      await check('Bilan ' + lesson.id);
    }
    for (const c of revisionChapters) {
      await route('revision/' + c.id, c.title);
      for (let i = 0; i < c.items.length; i++) {
        const ex = c.items[i];
        await p.getByRole('textbox', { name: 'Mot manquant' }).fill(ex.terms[0]);
        await check('Révision ' + c.id + ' #' + (i + 1));
        if (i === 0) {
          await btn('Indice').click();
          await check('Révision ' + c.id + ' indice');
        }
        await btn('Vérifier').click();
        await p
          .getByText(/Bonne réponse !/)
          .first()
          .waitFor();
        await btn(i === c.items.length - 1 ? 'Voir le bilan' : 'Question suivante').click();
      }
      await p.getByRole('heading', { name: 'Chapitre validé !' }).waitFor();
      await check('Bilan révision ' + c.id);
    }
    for (const d of [...allDrills, ...noviceDrills]) {
      await route('atelier/' + d.id, d.title);
      await check('Code ' + d.id);
      const inputs = p.getByRole('textbox', { name: /Trou \d+/ });
      for (let j = 0; j < d.solution.length; j++) await inputs.nth(j).fill(d.solution[j]);
      if (d.id === 'seuil') {
        await inputs.nth(0).fill('note > 10');
        await btn('Exécuter et vérifier').click();
        await p.getByText('Lire l’explication', { exact: true }).click();
        await p.getByText(/Essaie avec une note de dix/).waitFor();
        if (await p.getByRole('button', { name: /écouter l’explication/i }).count())
          throw Error('Ancienne voix encore disponible');
        const clip = await p.locator('audio').getAttribute('data-clip');
        if (clip && !['retry', 'human-encore'].includes(clip))
          throw Error('Clip inattendu ' + clip);
        await check('Erreur avec aide écrite');
        await inputs.nth(0).fill(d.solution[0]);
      }
      await btn('Exécuter et vérifier').click();
      await p
        .getByText(/Tous les cas passent !/)
        .first()
        .waitFor();
      await check('Résultat ' + d.id);
      if (d.id === 'nov-fibonacci') {
        await p.getByText('Voir la trace des variables', { exact: true }).first().click();
        await check('Trace Fibonacci');
        if ([320, 768, 1440].includes(width))
          await p.screenshot({ path: 'qa-screens/fibonacci-' + width + '.png', fullPage: false });
      }
    }
    if (runtime.length) problems.push({ width, height, runtime });
    data.push({ width, height, verifications: count });
    console.log(
      width +
        '×' +
        height +
        ': ' +
        count +
        ' états vérifiés, ' +
        problems.filter((x) => x.width === width).length +
        ' anomalie(s).',
    );
    await context.close();
  }
} finally {
  await writeFile('qa-screens/viewport-results.json', JSON.stringify({ data, problems }, null, 2));
  await b.close();
}
if (problems.length) {
  console.error(JSON.stringify(problems.slice(0, 16), null, 2));
  process.exitCode = 1;
}
