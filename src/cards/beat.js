import { simpleCard } from './lib/simpleCard.js';
import { decimal } from './lib/format.js';

const footnote = document.createDocumentFragment();
const beatLabel = document.createElement('strong');
beatLabel.textContent = '.beat';
footnote.append('Also known as ', beatLabel, ' time.');

const meta = {
  id: 'beat',
  title: 'Swatch Internet Time',
  category: 'standard',
  wikipedia: 'https://en.wikipedia.org/wiki/Swatch_Internet_Time',
  order: 50,
  footnote,
};

// Biel Mean Time is defined as a fixed UTC+1 with no daylight saving.
const BMT = '+01:00';
const MIDNIGHT = new Temporal.PlainTime();
const SECONDS_PER_BEAT = 86.4;
const twoDecimals = decimal(2);

let card, progressEl;
let lastBeatCentis = -1;

function create() {
  card = simpleCard(meta);

  progressEl = document.createElement('progress');
  progressEl.id = 'beatTimeTimeline';
  progressEl.max = 1000;
  card.article.insertBefore(progressEl, card.footer);

  return card.article;
}

function update({ now }) {
  const sinceMidnight = now.toZonedDateTimeISO(BMT).toPlainTime().since(MIDNIGHT);
  const beat = sinceMidnight.total('seconds') / SECONDS_PER_BEAT;
  const beatCentis = Math.floor(beat * 100);
  if (beatCentis === lastBeatCentis) return;
  lastBeatCentis = beatCentis;

  card.setValue(`@${twoDecimals.format(beat)} .beats`);
  progressEl.value = beat;
}

export const cards = [{ meta, create, update }];
