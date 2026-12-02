import { simpleCard } from './simpleCard.js';

// Generator for "show today's date in calendar X" cards.
//
// `calendar` is a Temporal/CLDR calendar id. Its card renders the full date
// through an Intl formatter set to that same calendar.
// `compute(isoDate) => string` replaces that rendering for schemes that are not
// real calendar ids (e.g. Holocene), and receives today's ISO PlainDate.
//
// Updates at day granularity: a key built from the calendar's own
// era/year/monthCode/day short-circuits the per-frame work.
//
// @param {{ id, title, calendar?, category?, wikipedia?, footnote?, order?, compute? }} config
// @returns {{ meta, create, update }}
export function calendarCard(config) {
  if (!config.calendar && !config.compute) {
    throw new Error(`calendarCard "${config.id}" needs a calendar or compute()`);
  }

  const meta = {
    id: config.id,
    title: config.title,
    category: config.category ?? 'calendars',
    wikipedia: config.wikipedia,
    order: config.order,
    footnote: config.footnote,
  };

  // The formatter's calendar must match the date's, or Intl throws a RangeError.
  const formatter = config.calendar
    && new Intl.DateTimeFormat(undefined, { dateStyle: 'full', calendar: config.calendar });

  let card;
  let lastKey;

  return {
    meta,
    create() {
      card = simpleCard(meta);
      return card.article;
    },
    update({ zonedNow }) {
      const d = (config.calendar ? zonedNow.withCalendar(config.calendar) : zonedNow).toPlainDate();
      // monthCode (not month) so leap months in lunisolar calendars stay distinct.
      const key = `${d.era ?? ''}:${d.year}:${d.monthCode}:${d.day}`;
      if (key === lastKey) return;
      lastKey = key;
      card.setValue(config.compute ? config.compute(d) : formatter.format(d));
    },
  };
}
