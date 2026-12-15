export const cruiseDepartureDates = {
  en: '15th and 20th of every month',
  pt: '15 e 20 de cada mês',
};

export const CRUISE_TIME_ZONE = 'America/Manaus';
const DEPARTURE_DAYS = [15, 20];
// Manaus uses UTC−04:00 year-round; the existing boarding time is 08:00.
const DEPARTURE_HOUR_UTC = 12;
const calendar = new Intl.DateTimeFormat('en', {
  timeZone: CRUISE_TIME_ZONE, year: 'numeric', month: 'numeric',
});
const dateFormats = {
  en: new Intl.DateTimeFormat('en-GB', {
    timeZone: CRUISE_TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric',
  }),
  'pt-BR': new Intl.DateTimeFormat('pt-BR', {
    timeZone: CRUISE_TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric',
  }),
};

/** @param {Date} [now] */
export function getNextCruiseDeparture(now = new Date()) {
  if (!Number.isFinite(now.getTime())) throw new RangeError('Invalid cruise schedule time');
  const parts = calendar.formatToParts(now);
  const year = Number(parts.find(part => part.type === 'year')?.value);
  const month = Number(parts.find(part => part.type === 'month')?.value) - 1;
  for (let offset = 0; offset < 2; offset++) {
    for (const day of DEPARTURE_DAYS) {
      const departure = new Date(Date.UTC(year, month + offset, day, DEPARTURE_HOUR_UTC));
      if (departure.getTime() > now.getTime()) return departure;
    }
  }
  throw new RangeError('Unable to find the next cruise departure');
}

/**
 * @param {Date} departure
 * @param {'en' | 'pt-BR'} language
 */
export function formatCruiseDeparture(departure, language) {
  return dateFormats[language].format(departure);
}

/**
 * @param {Date} departure
 * @param {'en' | 'pt-BR'} language
 * @param {string} [tourName]
 */
export function cruisePlanningUrl(departure, language, tourName = '') {
  const date = formatCruiseDeparture(departure, language);
  const message = language === 'pt-BR'
    ? `Olá Antonio, gostaria de planejar ${tourName || 'um cruzeiro na Amazônia'} com saída em ${date}, às 08h00 de Manaus.\n\nNúmero de viajantes:\n\nPode confirmar a disponibilidade e me ajudar a planejar?`
    : `Hello Antonio, I would like to plan ${tourName || 'an Amazon cruise'} departing on ${date} at 08:00 Manaus time.\n\nNumber of travellers:\n\nCould you confirm availability and help me plan?`;
  return `https://wa.me/5592994587173?text=${encodeURIComponent(message)}`;
}

/**
 * Refresh only the controlled time elements emitted by NextCruiseDeparture.
 * @param {string} html
 * @param {Date} [now]
 */
export function renderCruiseDepartures(html, now = new Date()) {
  const departure = getNextCruiseDeparture(now);
  const datedHtml = html.replace(
    /<time\b([^>]*\bdata-next-cruise-departure="(en|pt-BR)"[^>]*)>[^<]*<\/time>/g,
    (_, attributes, language) => {
      const freshAttributes = attributes.replace(/\bdatetime="[^"]*"/g, '').trim();
      return `<time ${freshAttributes} datetime="${departure.toISOString()}">${formatCruiseDeparture(departure, language)}</time>`;
    },
  );
  return datedHtml.replace(
    /<a\b([^>]*\bdata-cruise-planning-link="(en|pt-BR)"[^>]*)>/g,
    (_, attributes, language) => {
      const name = attributes.match(/\bdata-cruise-name="([^"]*)"/)?.[1] || '';
      const url = cruisePlanningUrl(departure, language, decodeURIComponent(name));
      return `<a ${attributes.replace(/\bhref="[^"]*"/g, '').trim()} href="${url}">`;
    },
  );
}
