import { calendarCard } from './lib/calendarCard.js';
import { decimal, gregorianYear, integer } from './lib/format.js';

// "Today's date in calendar X" cards. Each entry maps directly to a
// calendarCard config; the Holocene and International Fixed schemes aren't
// real calendar ids, so they supply a `compute` override built from the
// Gregorian/ISO date.

// Gregorian is forced so a locale whose default calendar differs still gets
// Gregorian months under the Holocene year.
const holoceneParts = new Intl.DateTimeFormat(undefined, {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', era: 'short', calendar: 'gregory',
});
const holoceneYear = decimal(0);

// International Fixed Calendar: thirteen 28-day months with Sol between June and
// July, each starting on a Sunday. Leap Day follows June 28 and Year Day follows
// December 28; neither belongs to a week or a month.
const SOL = 7;
const LEAP_DAY_OF_YEAR = 169;
const fixedParts = new Intl.DateTimeFormat(undefined, { dateStyle: 'full', calendar: 'gregory' });
// Weekday names as the full-date pattern spells them, Sunday first.
const SUNDAY = Temporal.PlainDate.from('1970-01-04');
const fixedWeekdays = Array.from({ length: 7 }, (_, i) =>
  fixedParts.formatToParts(SUNDAY.add({ days: i })).find((p) => p.type === 'weekday').value);

// Format an ISO date as an International Fixed date, in the locale's word order.
function fixedDate(d) {
  if (d.dayOfYear === d.daysInYear) return `Year Day, ${gregorianYear.format(d)}`;
  if (d.inLeapYear && d.dayOfYear === LEAP_DAY_OF_YEAR) return `Leap Day, ${gregorianYear.format(d)}`;

  // Zero-based index into the 364 days that belong to weeks.
  const index = d.dayOfYear - (d.inLeapYear && d.dayOfYear > LEAP_DAY_OF_YEAR ? 2 : 1);
  const month = Math.floor(index / 28) + 1;
  const day = (index % 28) + 1;

  // A Gregorian date with the same year, day, and month name supplies the
  // locale's layout. Sol borrows June's slot and is renamed below.
  let gregorianMonth = month;
  if (month === SOL) gregorianMonth = 6;
  else if (month > SOL) gregorianMonth = month - 1;
  const proxy = d.with({ month: gregorianMonth, day });

  return fixedParts.formatToParts(proxy)
    .map(({ type, value }) => {
      if (type === 'weekday') return fixedWeekdays[index % 7];
      if (type === 'month') {
        // Locales that number their months (e.g. ja) need the fixed month's ordinal.
        if (value === integer.format(gregorianMonth)) return integer.format(month);
        if (month === SOL) return 'Sol';
      }
      return value;
    })
    .join('');
}

const configs = [
  { id: 'hebrew', title: 'Hebrew Calendar', calendar: 'hebrew', wikipedia: 'https://en.wikipedia.org/wiki/Hebrew_calendar', footnote: 'Lunisolar — a leap month is added in 7 of every 19 years.', order: 100 },
  { id: 'islamic', title: 'Islamic (Hijri) Calendar', calendar: 'islamic-umalqura', wikipedia: 'https://en.wikipedia.org/wiki/Islamic_calendar', footnote: 'Purely lunar. Its year is ~11 days shorter than the solar one.', order: 110 },
  { id: 'persian', title: 'Solar Hijri (Jalali) Calendar', calendar: 'persian', wikipedia: 'https://en.wikipedia.org/wiki/Solar_Hijri_calendar', footnote: 'Solar — the year begins at the northern spring equinox.', order: 120 },
  { id: 'indian', title: 'Indian National Calendar', calendar: 'indian', wikipedia: 'https://en.wikipedia.org/wiki/Indian_national_calendar', footnote: 'India’s official civil calendar; its era starts in 78 CE.', order: 130 },
  { id: 'buddhist', title: 'Buddhist Calendar', calendar: 'buddhist', wikipedia: 'https://en.wikipedia.org/wiki/Buddhist_calendar', footnote: 'Thai solar calendar — runs 543 years ahead of the Gregorian year.', order: 140 },
  { id: 'japanese', title: 'Japanese Calendar', calendar: 'japanese', wikipedia: 'https://en.wikipedia.org/wiki/Japanese_era_name', footnote: 'Years are counted within the reigning emperor’s era (now Reiwa).', order: 150 },
  { id: 'coptic', title: 'Coptic Calendar', calendar: 'coptic', wikipedia: 'https://en.wikipedia.org/wiki/Coptic_calendar', footnote: 'Egyptian Christian calendar of 13 months; its era starts in 284 CE.', order: 160 },
  { id: 'roc', title: 'Minguo (ROC) Calendar', calendar: 'roc', wikipedia: 'https://en.wikipedia.org/wiki/Republic_of_China_calendar', footnote: 'Used in Taiwan; year 1 is 1912, the Republic’s founding.', order: 170 },
  { id: 'chinese', title: 'Chinese Calendar', calendar: 'chinese', wikipedia: 'https://en.wikipedia.org/wiki/Chinese_calendar', footnote: 'Lunisolar — years cycle through 12 zodiac animals and 10 stems.', order: 180 },
  {
    id: 'holocene',
    title: 'Holocene Calendar',
    wikipedia: 'https://en.wikipedia.org/wiki/Holocene_calendar',
    footnote: 'Adds 10,000 years to the Gregorian year, near civilization’s dawn.',
    order: 190,
    // Swap the Gregorian year and era for the Holocene ones, keeping the locale's word order.
    compute: (d) => holoceneParts.formatToParts(d)
      .map(({ type, value }) => {
        if (type === 'year') return holoceneYear.format(d.year + 10000);
        if (type === 'era') return 'HE';
        return value;
      })
      .join(''),
  },
  {
    id: 'internationalFixed',
    title: 'International Fixed Calendar',
    wikipedia: 'https://en.wikipedia.org/wiki/International_Fixed_Calendar',
    footnote: 'Thirteen 28-day months, with Sol between June and July, so every date keeps its weekday.',
    order: 200,
    compute: fixedDate,
  },
];

export const cards = configs.map(calendarCard);
