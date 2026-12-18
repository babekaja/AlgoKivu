import { chromium as pw } from 'playwright';
import { allDrills } from '@algokivu/game/atelier-catalogue';
import { noviceDrills } from '@algokivu/game/novices-drills';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = pathToFileURL(resolve('dist/offline/AlgoKivu.html')).href;
const drills = [...allDrills, ...noviceDrills];
const b = await pw.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  headless: true,
});
const summary = [];
await mkdir('qa-screens', { recursive: true });
try {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [667, 375],
    [768, 1024],
    [1440, 900],
  ]) {
    const ctx = await b.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      isMobile: width < 700,
      hasTouch: width < 1000,
      offline: true,
      reducedMotion: 'reduce',
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(3500);
    let count = 0,
      ran = 0;
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(root + '#/atelier');
    for (let i = 0; i < 3; i++)
      await p.getByRole('button', { name: 'Suivant', exact: true }).click();
    await p.getByLabel('Ton prénom', { exact: true }).fill('Amina');
    await p.getByRole('button', { name: 'Suivant', exact: true }).click();
    await p.getByRole('radio', { name: 'Amina', exact: true }).check();
    await p.getByRole('button', { name: 'Entrer dans le jeu', exact: true }).click();
    await p.getByRole('heading', { name: 'Atelier de code', exact: true }).waitFor();
    const modules = await p
      .locator('.at-module-title img, .at-hero img')
      .evaluateAll(async (xs) => {
        await Promise.all(xs.map((x) => x.decode()));
        return xs.map((x) => x.naturalWidth);
      });
    assert.equal(modules.length, 12);
    assert.ok(modules.every((w) => w > 0));
    if (width === 390 || width === 1440)
      await p.screenshot({ path: 'qa-screens/atelier-' + width + '.png' });
    for (const d of drills) {
      await p.goto(root + '#/atelier/' + d.id);
      await p.getByRole('heading', { name: d.title, exact: true }).waitFor();
      const fields = p.locator('.at-slot input');
      assert.equal(await fields.count(), d.solution.length, d.id);
      for (let i = 0; i < d.solution.length; i++) {
        const field = fields.nth(i);
        if (width === 320 && d.id === 'nov-operations') {
          await p
            .getByRole('button', { name: new RegExp('Aller au trou ' + (i + 1) + '(?:,|$)') })
            .click();
          assert.equal(await field.evaluate((el) => el === el.ownerDocument.activeElement), true);
        }
        const box = await field.evaluate((el) => {
          const r = el.getBoundingClientRect(),
            e = el.closest('.at-editor').getBoundingClientRect();
          return {
            w: r.width,
            h: r.height,
            l: r.left,
            r: r.right,
            eL: e.left,
            eR: e.right,
            viewport: document.documentElement.clientWidth,
            doc: document.documentElement.scrollWidth,
            opacity: getComputedStyle(el).opacity,
            visibility: getComputedStyle(el).visibility,
          };
        });
        assert.ok(
          box.w >= 95 &&
            box.h >= 37 &&
            box.l >= box.eL &&
            box.r <= box.eR + 1 &&
            box.doc <= box.viewport + 1 &&
            box.visibility === 'visible' &&
            box.opacity === '1',
          JSON.stringify({ width, id: d.id, i, box }),
        );
        count++;
        if (width === 320 || width === 1440) await field.fill(d.solution[i]);
      }
      if (width === 320 || width === 1440) {
        await p.getByRole('button', { name: 'Exécuter et vérifier' }).click();
        await p.getByText(/Tous les cas passent !/).waitFor();
        ran++;
      }
      if (d.id === 'nov-operations' && (width === 320 || width === 1440))
        await p.screenshot({ path: 'qa-screens/operations-' + width + '.png', fullPage: true });
    }
    await p.goto(root + '#/atelier/nov-identite');
    await p.getByRole('heading', { name: 'Se présenter' }).waitFor();
    await p.getByRole('button', { name: 'Effacer mes réponses' }).click();
    await p.getByRole('button', { name: 'Exécuter et vérifier' }).click();
    assert.equal(
      await p
        .locator('.at-slot input')
        .first()
        .evaluate(
          (el) =>
            el === el.ownerDocument.activeElement && el.getAttribute('aria-invalid') === 'true',
        ),
      true,
    );
    await p.getByRole('button', { name: '&', exact: true }).click();
    assert.equal(await p.locator('.at-slot input').first().inputValue(), '&');
    assert.deepEqual(errors, []);
    summary.push({ width, height, drills: drills.length, fields: count, programsRun: ran });
    console.log(JSON.stringify(summary.at(-1)));
    await ctx.close();
  }
} finally {
  await writeFile('qa-screens/atelier24-results.json', JSON.stringify(summary, null, 2));
  await b.close();
}
