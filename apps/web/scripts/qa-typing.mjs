import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const baseline = process.env.QA_EXPECT_JUMP === '1';
const url = pathToFileURL(resolve(process.env.QA_HTML || 'dist/offline/AlgoKivu.html')).href;
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
const sizes = baseline
  ? [[390, 844]]
  : [
      [320, 568],
      [390, 844],
      [667, 375],
      [768, 1024],
      [1024, 768],
      [1440, 900],
    ];
const cases = [];
try {
  for (const [width, height] of sizes) {
    const ctx = await b.newContext({
      viewport: { width, height },
      isMobile: width < 700,
      hasTouch: width < 1000,
      deviceScaleFactor: 1,
      offline: true,
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const button = (name) => page.getByRole('button', { name, exact: true });
    const inputState = (field) =>
      field.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return {
          focused: document.activeElement === el,
          y: scrollY,
          x: r.x,
          top: r.y,
          width: r.width,
          value: el.value,
          font: parseFloat(getComputedStyle(el).fontSize),
        };
      });
    async function type(field, value, label, mayJump = false) {
      await field.click();
      await field.evaluate(
        () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))),
      );
      let before = await inputState(field);
      if (mayJump && !before.focused) {
        const active = await page.evaluate(() => document.activeElement?.tagName);
        assert.equal(active, 'H1', 'ancienne version : le titre récupère le focus');
        cases.push({ width, height, label, focused: false, active });
        return;
      }
      assert.ok(before.focused, label + ' focus initial');
      await page.keyboard.type(value);
      await field.evaluate(
        () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))),
      );
      const after = await inputState(field);
      cases.push({
        width,
        height,
        label,
        delta: Math.round(after.y - before.y),
        focused: after.focused,
        font: after.font,
      });
      if (mayJump) {
        assert.ok(
          !after.focused && Math.abs(after.y - before.y) > 10,
          'ancienne version : ' + JSON.stringify({ before, after }),
        );
        return;
      }
      assert.equal(after.focused, true, label + ' garde le focus');
      assert.equal(after.value, value, label + ' garde la saisie');
      assert.ok(
        Math.abs(after.y - before.y) <= 2,
        label + ' maintient le défilement : ' + JSON.stringify({ before, after }),
      );
      assert.ok(
        Math.abs(after.width - before.width) <= 1 && Math.abs(after.top - before.top) <= 2,
        label + ' maintient la géométrie',
      );
      if (width < 700)
        assert.ok(after.font >= 16, label + ' ne déclenche pas le zoom iOS par petite police');
    }
    await page.goto(url + '#/accueil');
    for (let i = 0; i < 3; i++) await button('Suivant').click();
    await type(page.getByLabel('Ton prénom', { exact: true }), 'Amina', 'Prénom');
    await button('Suivant').click();
    await page.getByRole('radio', { name: 'Amina', exact: true }).check();
    await button('Entrer dans le jeu').click();
    await page.goto(url + '#/atelier/nov-operations');
    const editor = page.getByRole('textbox', { name: /Trou \d+/ }).last();
    await type(editor, '123456789012345678901234567890', 'Trou bas du programme', baseline);
    if (!baseline) {
      await page.reload();
      assert.equal(
        await editor.inputValue(),
        '123456789012345678901234567890',
        'brouillon gardé après recharge',
      );
      await page.goto(url + '#/revision/bases');
      await type(
        page.getByRole('textbox', { name: 'Mot manquant' }),
        'résoudre',
        'Phrase à compléter',
      );
      await button('Vérifier').click();
      await page
        .getByText(/Bonne réponse !/)
        .first()
        .waitFor();
      await page.goto(url + '#/profil');
      const profile = page.getByLabel('Ton prénom', { exact: true });
      await profile.fill('');
      await type(profile, 'Amina de Bukavu', 'Prénom du profil');
      await button('Enregistrer').click();
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
} finally {
  console.log(JSON.stringify(cases, null, 2));
  await b.close();
}
