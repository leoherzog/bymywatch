import './gregorian.css';
import { integer } from './lib/format.js';

const meta = { id: 'localDate', title: 'Gregorian Calendar', category: 'calendars', wikipedia: 'https://en.wikipedia.org/wiki/Gregorian_calendar', order: 30, fullWidth: true };

// Use the locale the runtime actually resolved to for formatting, so weekday
// names and week info stay consistent with each other.
const locale = new Intl.Locale(new Intl.DateTimeFormat().resolvedOptions().locale);
const weekInfo = locale.getWeekInfo?.() ?? locale.weekInfo;
const FIRST_DAY = weekInfo?.firstDay ?? 7;
const WEEKEND = new Set(weekInfo?.weekend ?? [6, 7]); // dayOfWeek values (1=Mon..7=Sun)

// Gregorian is forced so a locale whose default calendar differs (e.g. Persian)
// still labels this grid with Gregorian months and years.
const monthName = new Intl.DateTimeFormat(undefined, { month: 'long', calendar: 'gregory' });
const yearName = new Intl.DateTimeFormat(undefined, { year: 'numeric', calendar: 'gregory' });

// Map a column index (0 = first day of the locale's week) to a Temporal dayOfWeek.
const dowForColumn = (col) => ((FIRST_DAY - 1 + col) % 7) + 1;
const isWeekendColumn = (col) => WEEKEND.has(dowForColumn(col));

// Build locale-aware weekday headers starting from the locale's first day.
// 1970-01-04 is a Sunday (Temporal dayOfWeek 7); offset to reach FIRST_DAY.
const SUNDAY = Temporal.PlainDate.from('1970-01-04');
const weekdayName = (weekday) => new Intl.DateTimeFormat(undefined, { weekday });
const [narrowDay, shortDay, longDay] = ['narrow', 'short', 'long'].map(weekdayName);
const DAY_ABBRS = Array.from({ length: 7 }, (_, i) => {
  const date = SUNDAY.add({ days: (FIRST_DAY % 7) + i });
  return {
    narrow: narrowDay.format(date),
    short: shortDay.format(date),
    full: longDay.format(date),
    weekend: isWeekendColumn(i),
  };
});

// --- Month view elements ---
let monthViewEl, monthNameEl, monthYearEl, monthTbody;

// --- Year view elements ---
let yearViewEl, yearHeadingEl;
const yearTbodies = [];
const yearMonthHeadings = [];

// --- Shared ---
let footerEl;
let showFullYear = false;
let lastDate = null;

function buildWeekdayHeader(format) {
  const headRow = document.createElement('tr');
  const key = format === 'narrow' ? 'narrow' : 'short';
  for (const day of DAY_ABBRS) {
    const th = document.createElement('th');
    th.scope = 'col';
    if (day.weekend) th.classList.add('weekend');
    const abbrEl = document.createElement('abbr');
    abbrEl.title = day.full;
    abbrEl.textContent = day[key];
    th.appendChild(abbrEl);
    headRow.appendChild(th);
  }
  return headRow;
}

function create() {
  const article = document.createElement('article');
  article.id = meta.id;

  // Header (click target for toggle)
  const header = document.createElement('header');
  const headerLabel = document.createTextNode(meta.title + ' ');
  const toggleIndicator = document.createElement('span');
  toggleIndicator.className = 'toggle-indicator';
  toggleIndicator.textContent = '\u25b6';
  header.appendChild(headerLabel);
  header.appendChild(toggleIndicator);
  header.addEventListener('click', () => {
    showFullYear = !showFullYear;
    monthViewEl.hidden = showFullYear;
    yearViewEl.hidden = !showFullYear;
    toggleIndicator.textContent = showFullYear ? '\u25bc' : '\u25b6';
  });
  article.appendChild(header);

  // --- Month view (default) ---
  monthViewEl = document.createElement('div');
  monthViewEl.className = 'month-view';

  const monthHgroup = document.createElement('hgroup');
  monthNameEl = document.createElement('h2');
  monthYearEl = document.createElement('p');
  monthHgroup.appendChild(monthNameEl);
  monthHgroup.appendChild(monthYearEl);
  monthViewEl.appendChild(monthHgroup);

  const monthTable = document.createElement('table');
  const monthThead = document.createElement('thead');
  monthThead.appendChild(buildWeekdayHeader('short'));
  monthTable.appendChild(monthThead);
  monthTbody = document.createElement('tbody');
  monthTable.appendChild(monthTbody);
  monthViewEl.appendChild(monthTable);

  article.appendChild(monthViewEl);

  // --- Year view (hidden) ---
  yearViewEl = document.createElement('div');
  yearViewEl.className = 'year-view';
  yearViewEl.hidden = true;

  const yearHgroup = document.createElement('hgroup');
  yearHeadingEl = document.createElement('h2');
  yearHgroup.appendChild(yearHeadingEl);
  yearViewEl.appendChild(yearHgroup);

  const gridContainer = document.createElement('div');
  gridContainer.className = 'year-grid';

  for (let m = 0; m < 12; m++) {
    const section = document.createElement('section');

    const heading = document.createElement('h3');
    yearMonthHeadings[m] = heading;
    section.appendChild(heading);

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    thead.appendChild(buildWeekdayHeader('narrow'));
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    yearTbodies[m] = tbody;
    table.appendChild(tbody);

    section.appendChild(table);
    gridContainer.appendChild(section);
  }

  yearViewEl.appendChild(gridContainer);
  article.appendChild(yearViewEl);

  // Footer (shared)
  const footer = document.createElement('footer');
  footerEl = document.createElement('small');
  footer.appendChild(footerEl);
  article.appendChild(footer);

  return article;
}

function emptyCell(col) {
  const cell = document.createElement('td');
  if (isWeekendColumn(col)) cell.classList.add('weekend');
  return cell;
}

function markTime(time) {
  const mark = document.createElement('mark');
  time.replaceWith(mark);
  mark.appendChild(time);
}

// Fill `tbody` with the weeks of the month starting at `firstOfMonth`, marking `today` if it falls there.
function fillMonth(tbody, firstOfMonth, today) {
  tbody.replaceChildren();
  const startCol = (firstOfMonth.dayOfWeek - FIRST_DAY + 7) % 7;

  let row = document.createElement('tr');
  for (let col = 0; col < startCol; col++) row.appendChild(emptyCell(col));

  for (let i = 0; i < firstOfMonth.daysInMonth; i++) {
    const date = firstOfMonth.add({ days: i });
    const col = (startCol + i) % 7;
    const cell = emptyCell(col);
    const time = document.createElement('time');
    time.dateTime = date.toString();
    time.textContent = integer.format(date.day);
    cell.appendChild(time);
    if (date.equals(today)) markTime(time);
    row.appendChild(cell);

    if (col === 6) {
      tbody.appendChild(row);
      row = document.createElement('tr');
    }
  }

  if (row.childElementCount) {
    for (let col = row.childElementCount; col < 7; col++) row.appendChild(emptyCell(col));
    tbody.appendChild(row);
  }
}

// Move the <mark> within `root` to `today`'s cell, if it has one.
function moveMark(root, today) {
  const oldMark = root.querySelector('mark');
  oldMark?.replaceWith(...oldMark.childNodes);
  const time = root.querySelector(`time[datetime="${today}"]`);
  if (time) markTime(time);
}

function update({ zonedNow }) {
  const today = zonedNow.toPlainDate();
  if (lastDate?.equals(today)) return;
  const sameYear = lastDate?.year === today.year;
  const sameMonth = sameYear && lastDate.month === today.month;
  const year = yearName.format(today);

  // --- Month view ---
  monthNameEl.textContent = monthName.format(today);
  monthYearEl.textContent = year;
  if (sameMonth) {
    moveMark(monthTbody, today);
  } else {
    fillMonth(monthTbody, today.with({ day: 1 }), today);
  }

  // --- Year view ---
  if (sameYear) {
    moveMark(yearViewEl, today);
  } else {
    yearHeadingEl.textContent = year;
    for (let m = 1; m <= 12; m++) {
      const firstOfMonth = today.with({ month: m, day: 1 });
      yearMonthHeadings[m - 1].textContent = monthName.format(firstOfMonth);
      fillMonth(yearTbodies[m - 1], firstOfMonth, today);
    }
  }

  // --- Footer ---
  footerEl.replaceChildren(
    'Day ',
    Object.assign(document.createElement('strong'), { textContent: integer.format(today.dayOfYear) }),
    ` of ${integer.format(today.daysInYear)} · Week `,
    Object.assign(document.createElement('strong'), { textContent: integer.format(today.weekOfYear) }),
  );

  lastDate = today;
}

export const cards = [{ meta, create, update }];
