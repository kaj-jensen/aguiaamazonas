# Automatic cruise departures

Both cruises depart on the 15th and 20th of every month at 08:00 in Manaus (America/Manaus, UTC−04:00). The next departure is strictly in the future: the current sailing stops appearing at 08:00, then the date advances to the 20th or the following month's 15th. December and February rollovers follow the calendar automatically.

`lib/cruise-schedule.js` owns the calculation and bilingual date formatting. `src/components/NextCruiseDeparture.astro` shows the date on the catalogue cards, cruise comparison and each cruise's own page. The recurring monthly schedule remains visible below it.

The existing Cloudflare Pages middleware refreshes these date elements on every HTML request, so the displayed date does not depend on a recent site build or JavaScript. HTML containing live departure dates uses `no-store` for browsers and the Cloudflare CDN and omits the static asset's ETag and Last-Modified validators. Other HTML keeps its existing caching behaviour. Inline-script hashes and existing security headers are preserved.

The small client script also refreshes at departure time and when a tab becomes visible or returns from the back/forward cache. This keeps an already-open page current. It uses Manaus time regardless of the visitor's timezone and resynchronises at least daily.

A highlighted departure notice appears immediately below the navigation on both homepages, the cruise comparison pages and individual cruise pages. It shows the next date, a route comparison link and a direct WhatsApp planning link; screens wider than 650px also show the monthly schedule and Manaus boarding time. The message includes the displayed date and, on package pages, the package name. Cloudflare and the client refresh this link alongside the date, including without JavaScript. Opening the link prepares a message; the traveller sends it in WhatsApp.

`npm run test:cruise-schedule` checks boarding cutoffs, month/year transitions, leap day, language formatting, stale build replacement, caching and CSP preservation. The production release gate also runs the desktop/mobile browser checks, including an open-page rollover, visitors in other timezones and JavaScript-disabled delivery. No scheduled job or calendar service is required.
