import { test, expect } from '@playwright/test';

const pairs = [
  ['/', '/amazon-river-cruises-from-manaus/', '/jardim-maravilha-lodge/', '/guide/how-many-days-amazon-tour-manaus/', '/brazilian-amazon-travel-guide/'],
  ['/pt/', '/pt/cruzeiros-na-amazonia-saindo-de-manaus/', '/pt/pousada-jardim-maravilha/', '/pt/guia/quantos-dias-passeio-amazonia-manaus/', '/pt/guia-de-viagem-amazonia-brasileira/']
];

for (const [home, cruise, lodge, article, hub] of pairs) {
  test('Compare cruises and navigate the planning guides from ' + home, async ({page}) => {
    await page.goto(home);
    await expect(page.locator('h1')).toHaveText(home === '/' ? 'Amazon Rainforest Tours from Manaus' : 'Passeios na Amazônia saindo de Manaus');
    await expect(page.locator('.catalogue-head a[href="' + cruise + '"]')).toHaveCount(1);
    await expect(page.locator('.catalogue-head a[href="' + lodge + '"]')).toHaveCount(1);
    await page.goto(cruise);
    await expect(page.locator('.choice a')).toHaveCount(2);
    await expect(page.locator('.map svg[role="img"]')).toHaveCount(2);
    await expect(page.locator('.questions details')).toHaveCount(5);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://www.aguiaamazonas.com.br' + cruise);
    for (const width of [360, 901, 1280]) {
      await page.setViewportSize({width,height:840});
      await page.evaluate(() => document.fonts.ready.then(() => true));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.goto(hub);
    await expect(page.locator('.deep-dive-grid a')).toHaveCount(12);
    await page.goto(article);
    for (const path of [cruise,lodge]) {
      await expect(page.locator('.planning-content a[href="' + path + '"]')).toHaveCount(1);
    }
  });
}
