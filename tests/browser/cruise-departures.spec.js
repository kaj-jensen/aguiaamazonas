import {test, expect} from '@playwright/test';
import {getNextCruiseDeparture} from '../../lib/cruise-schedule.js';

test.use({timezoneId: 'Asia/Tokyo'});

test('both cruise packages show the localized next sailing on every booking surface', async ({page}) => {
  await page.clock.setFixedTime(new Date('2027-01-14T20:00:00Z'));
  for (const pt of [false, true]) {
    const expected = pt ? '15 de janeiro de 2027' : '15 January 2027';
    const home = pt ? '/pt/' : '/';
    await page.goto(home);
    const notice = page.locator('.cruise-notice');
    await expect(notice).toBeInViewport();
    await expect(notice.locator('time')).toHaveText(expected);
    const planningLink = notice.locator('a[data-cruise-planning-link]');
    await expect(planningLink).toBeInViewport();
    expect(new URL(await planningLink.getAttribute('href')).searchParams.get('text')).toContain(expected);
    await expect(notice.locator('.cruise-notice-compare')).toHaveAttribute('href', pt ? '/pt/cruzeiros-na-amazonia-saindo-de-manaus/' : '/amazon-river-cruises-from-manaus/');
    const cards = page.locator('.finder-grid time[data-next-cruise-departure]');
    await expect(cards).toHaveCount(2);
    for (const card of await cards.all()) {
      await expect(card).toHaveText(expected);
      await expect(card).toHaveAttribute('datetime', '2027-01-15T12:00:00.000Z');
    }
    await expect(page.locator('.finder-grid [data-kind]:not([data-kind="cruise"]) time[data-next-cruise-departure]')).toHaveCount(0);
    await page.goto(pt ? '/pt/cruzeiros-na-amazonia-saindo-de-manaus/' : '/amazon-river-cruises-from-manaus/');
    const comparison = page.locator('.sailing time[data-next-cruise-departure], .routes time[data-next-cruise-departure]');
    await expect(comparison).toHaveCount(3);
    for (const date of await comparison.all()) await expect(date).toHaveText(expected);
    for (const slug of pt ? ['cruzeiro-3-dias-2-noites', 'cruzeiro-4-dias-3-noites'] : ['amazon-cruise-3-days-2-nights', 'amazon-cruise-4-days-3-nights']) {
      await page.goto(`${pt ? '/pt/experiencias/' : '/experiences/'}${slug}/`);
      await expect(page.locator('.tour-hero-copy time[data-next-cruise-departure]')).toHaveText(expected);
      await expect(notice).toBeInViewport();
      const message = new URL(await planningLink.getAttribute('href')).searchParams.get('text');
      expect(message).toContain(expected);
      expect(message).toContain(await page.locator('h1').innerText());
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

test('an open cruise page advances at boarding time and into the next year', async ({page}) => {
  await page.clock.install({time: new Date('2026-12-15T11:59:00Z')});
  await page.goto('/experiences/amazon-cruise-3-days-2-nights/');
  const date = page.locator('.cruise-notice time[data-next-cruise-departure]');
  const planningLink = page.locator('a[data-cruise-planning-link]');
  await expect(date).toHaveText('15 December 2026');
  await page.clock.pauseAt(new Date('2026-12-15T11:59:59Z'));
  await page.clock.runFor(1200);
  await expect(date).toHaveText('20 December 2026');
  expect(new URL(await planningLink.getAttribute('href')).searchParams.get('text')).toContain('20 December 2026');
  await page.clock.fastForward(5 * 86_400_000);
  await expect(date).toHaveText('15 January 2027');
  expect(new URL(await planningLink.getAttribute('href')).searchParams.get('text')).toContain('15 January 2027');
});

test('Cloudflare supplies the current next sailing even without JavaScript', async ({browser, baseURL}) => {
  const context = await browser.newContext({baseURL, javaScriptEnabled: false, timezoneId: 'Pacific/Auckland'});
  const page = await context.newPage();
  const response = await page.goto('/pt/experiencias/cruzeiro-4-dias-3-noites/');
  await expect(page.locator('.cruise-notice time[data-next-cruise-departure]')).toHaveAttribute('datetime', getNextCruiseDeparture().toISOString());
  const planningLink = page.locator('a[data-cruise-planning-link]');
  const message = new URL(await planningLink.getAttribute('href')).searchParams.get('text');
  expect(message).toContain(await page.locator('.cruise-notice time').innerText());
  expect(message).toContain(await page.locator('h1').innerText());
  expect(response.headers()['cache-control']).toContain('no-store');
  expect(response.headers()['etag']).toBeUndefined();
  await context.close();
});
