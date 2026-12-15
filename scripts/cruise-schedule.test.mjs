import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextCruiseDeparture, formatCruiseDeparture, renderCruiseDepartures, cruisePlanningUrl } from '../lib/cruise-schedule.js';
import { onRequest } from '../functions/_middleware.js';

for (const [name, now, expected] of [
  ['before the first monthly sailing', '2026-12-01T12:00:00Z', '2026-12-15T12:00:00.000Z'],
  ['until 07:59:59 in Manaus on the 15th', '2026-12-15T11:59:59.999Z', '2026-12-15T12:00:00.000Z'],
  ['at 08:00 in Manaus on the 15th', '2026-12-15T12:00:00Z', '2026-12-20T12:00:00.000Z'],
  ['between monthly sailings', '2026-12-19T20:00:00Z', '2026-12-20T12:00:00.000Z'],
  ['until 07:59:59 in Manaus on the 20th', '2026-12-20T11:59:59.999Z', '2026-12-20T12:00:00.000Z'],
  ['at 08:00 on the 20th across New Year', '2026-12-20T12:00:00Z', '2027-01-15T12:00:00.000Z'],
  ['after a February departure', '2027-02-20T12:00:00Z', '2027-03-15T12:00:00.000Z'],
  ['on leap day', '2028-02-29T23:00:00Z', '2028-03-15T12:00:00.000Z'],
  ['when the UTC month has changed before Manaus', '2027-01-01T02:00:00Z', '2027-01-15T12:00:00.000Z'],
]) {
  test(`next departure ${name}`, () => {
    assert.equal(getNextCruiseDeparture(new Date(now)).toISOString(), expected);
  });
}

test('dates are formatted in each language using the departure timezone', () => {
  const departure = new Date('2026-12-20T12:00:00Z');
  assert.equal(formatCruiseDeparture(departure, 'en'), '20 December 2026');
  assert.equal(formatCruiseDeparture(departure, 'pt-BR'), '20 de dezembro de 2026');
  assert.throws(() => getNextCruiseDeparture(new Date('invalid')), RangeError);
});

test('server refreshes stale build dates while preserving markup and scripts', () => {
  const html = '<time datetime="2000-01-15T12:00:00Z" data-next-cruise-departure="en" class="date">old</time>'
    + '<time data-next-cruise-departure="pt-BR" datetime="2000-01-15T12:00:00Z">antiga</time>'
    + '<script>window.example = "unchanged";</script>';
  const rendered = renderCruiseDepartures(html, new Date('2026-12-20T12:00:00Z'));
  assert.equal((rendered.match(/datetime="2027-01-15T12:00:00.000Z"/g) || []).length, 2);
  assert.match(rendered, />15 January 2027<\/time>/);
  assert.match(rendered, />15 de janeiro de 2027<\/time>/);
  assert.match(rendered, /class="date"/);
  assert.ok(rendered.endsWith('<script>window.example = "unchanged";</script>'));
});

test('Pages serves fresh dates without static cache validators and keeps CSP', async () => {
  const response = await onRequest({
    request: new Request('https://www.aguiaamazonas.com.br/experiences/amazon-cruise-3-days-2-nights/'),
    next: async () => new Response('<time datetime="2000-01-15T12:00:00Z" data-next-cruise-departure="en">old</time><script>window.example = 1;</script>', {
      headers: {
        'Content-Type': 'text/html', 'Cache-Control': 'public, max-age=31536000',
        'ETag': '"static"', 'Last-Modified': 'Sat, 01 Jan 2000 00:00:00 GMT',
      },
    }),
  });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('Cloudflare-CDN-Cache-Control'), 'no-store');
  assert.equal(response.headers.get('ETag'), null);
  assert.equal(response.headers.get('Last-Modified'), null);
  assert.ok(html.includes(`datetime="${getNextCruiseDeparture().toISOString()}"`));
  assert.match(response.headers.get('Content-Security-Policy'), /script-src[^;]*'sha256-/);
  assert.doesNotMatch(response.headers.get('Content-Security-Policy'), /script-src[^;]*'unsafe-inline'/);
});

test('planning links keep the departure date and package name in both languages', () => {
  for (const [language, name, date] of [
    ['en', 'Rio Negro River Cruise', '15 January 2027'],
    ['pt-BR', 'Cruzeiro de expedição em Anavilhanas', '15 de janeiro de 2027'],
  ]) {
    const html = `<a href="https://wa.me/5592994587173?text=old" data-cruise-planning-link="${language}" data-cruise-name="${encodeURIComponent(name)}" target="_blank">Plan</a>`;
    const rendered = renderCruiseDepartures(html, new Date('2026-12-20T12:00:00Z'));
    const url = new URL(rendered.match(/href="([^"]*)"/)[1]);
    assert.equal(url.origin, 'https://wa.me');
    assert.equal(url.pathname, '/5592994587173');
    const message = url.searchParams.get('text');
    assert.ok(message.includes(name));
    assert.ok(message.includes(date));
    assert.ok(message.includes(language === 'en' ? 'confirm availability' : 'confirmar a disponibilidade'));
    assert.ok(rendered.includes('target="_blank"'));
  }
  const generic = new URL(cruisePlanningUrl(new Date('2027-01-15T12:00:00Z'), 'en'));
  assert.ok(generic.searchParams.get('text').includes('an Amazon cruise'));
});

test('unrelated static HTML keeps its cache headers', async () => {
  const response = await onRequest({
    request: new Request('https://www.aguiaamazonas.com.br/about/'),
    next: async () => new Response('<h1>About Antonio</h1>', {
      headers: {'Content-Type': 'text/html', 'Cache-Control': 'public, max-age=60', 'ETag': '"about"'},
    }),
  });
  assert.equal(response.headers.get('Cache-Control'), 'public, max-age=60');
  assert.equal(response.headers.get('ETag'), '"about"');
});
