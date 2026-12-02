// Shared Intl formatters, built once in the browser's locale so every card renders
// dates, clocks, and numbers the same way. Intl.DateTimeFormat throws on a
// ZonedDateTime: format its Instant or a Plain type instead.

/** Full date in the locale's own calendar. */
export const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'full' });

/** Gregorian year alone, even where the locale's default calendar is another. */
export const gregorianYear = new Intl.DateTimeFormat(undefined, { year: 'numeric', calendar: 'gregory' });

/** Wall clock in the system time zone, with the zone's name. */
export const localClock = new Intl.DateTimeFormat(undefined, { timeStyle: 'long' });

/** Wall clock in UTC, with the zone's name. */
export const utcClock = new Intl.DateTimeFormat(undefined, { timeStyle: 'long', timeZone: 'UTC' });

/** Clock for a timescale offset from UTC. It has no zone name, since Intl would label it UTC. */
export const timescaleClock = new Intl.DateTimeFormat(undefined, { timeStyle: 'medium', timeZone: 'UTC' });

/** Whole number with locale grouping and digits. */
export const integer = new Intl.NumberFormat();

/** Count of seconds with the locale's unit label. */
export const secondCount = new Intl.NumberFormat(undefined, { style: 'unit', unit: 'second', unitDisplay: 'short' });

/**
 * Ungrouped number with exactly `digits` fraction digits. Truncates, so a readout
 * never shows a value it has not reached.
 * @param {number} digits
 * @returns {Intl.NumberFormat}
 */
export function decimal(digits) {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    roundingMode: 'trunc',
    useGrouping: false,
  });
}
