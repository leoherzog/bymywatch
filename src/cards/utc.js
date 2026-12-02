import { timescaleCard } from './lib/timescaleCard.js';
import { utcClock } from './lib/format.js';

const footnote = document.createDocumentFragment();
const gmtLink = document.createElement('a');
gmtLink.target = '_blank';
gmtLink.rel = 'noopener noreferrer';
gmtLink.href = 'https://en.wikipedia.org/wiki/Greenwich_Mean_Time';
gmtLink.textContent = 'GMT';
footnote.append('Which is actually a different thing than Greenwich Mean Time (', gmtLink, ')!');

export const cards = [
  timescaleCard({
    id: 'utc',
    title: 'Coordinated Universal Time (UTC)',
    category: 'standard',
    wikipedia: 'https://en.wikipedia.org/wiki/Coordinated_Universal_Time',
    order: 40,
    footnote,
    compute: ({ now }) => utcClock.format(now),
  }),
];
