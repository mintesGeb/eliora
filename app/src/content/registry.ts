import storiesJson from './generated/stories.json';
import songsJson from './generated/songs.json';
import { pictureSets } from './generated/pictures';
import { books, packs } from './books';
import { merchCollections, merchItems } from './merch';
import { overrides } from './overrides';
import { isInWindow, seasonalSets, type SeasonalSet } from './seasons';
import type { Book, Release, Song, Story } from './types';

const DEFAULT_PDF_PRICE = null; // TODO: single-story PDF price

export const stories: Story[] = (storiesJson as Story[]).map((s) => {
  const o = overrides[s.slug] ?? {};
  const bookId = books.find((b) => b.storyIds.includes(s.id))?.id ?? null;
  return {
    ...s,
    narration: o.narration ?? null,
    release: o.release ?? s.release,
    bookId,
    pdf: o.pdf ?? { url: null, price: DEFAULT_PDF_PRICE, label: 'Buy this story (PDF)' },
  };
});

export const songs: Song[] = (songsJson as Song[]).map((g) => {
  const story = stories.find((s) => s.id === g.storyId);
  const o = story ? overrides[story.slug] ?? {} : {};
  return { ...g, title: o.songTitle ?? g.title, subtitle: o.songSubtitle ?? null, audio: o.song ?? null, release: o.release ?? g.release };
});

export { books, packs, merchItems, merchCollections };

export const getStory = (id: string) => stories.find((s) => s.id === id);
export const getSong = (id: string) => songs.find((s) => s.id === id);
export const getBook = (id: string) => books.find((b) => b.id === id);
export const getPack = (id: string) => packs.find((p) => p.id === id);
export const songsForStory = (s: Story) => s.songIds.map(getSong).filter(Boolean) as Song[];
export const storyForSong = (g: Song) => getStory(g.storyId);
/** Book screens show the book's printed title; story screens show the episode title. */
export const bookStoryTitle = (b: Book, s: Story) => b.storyTitles?.[s.id] ?? s.title;
export const storiesForBook = (b: Book) => b.storyIds.map(getStory).filter(Boolean) as Story[];

/** Branded stand-ins for stories with no still pictures yet (Eliora logo art). */
export const PLACEHOLDER_PICTURE: number = require('../../assets/brand/placeholder.jpg');
export const PLACEHOLDER_THUMB: number = require('../../assets/brand/thumb.jpg');

/** Still pictures for a story (or the song's story). Empty = show the placeholder card. */
export const picturesFor = (storyId: string): number[] => {
  const s = getStory(storyId);
  return (s?.pictureSetId && pictureSets[s.pictureSetId]) || [];
};

export const isPlayable = (r: Release) => r.state === 'available';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** A date like "Dec 10" that has recently passed (the episode slipped). Non-dates ("Holy Week") never count as past. */
function isPastDate(label: string, today = new Date()) {
  const m = /^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})/.exec(label.trim());
  if (!m) return false;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  if (month < 0) return false;
  // Labels have no year: a date in the last ~4 months (this year or last) counts as missed; anything else is upcoming.
  return [0, -1].some((dy) => {
    const d = new Date(today.getFullYear() + dy, month, Number(m[2]), 23, 59);
    const daysAgo = (today.getTime() - d.getTime()) / 86_400_000;
    return daysAgo > 0 && daysAgo < 120;
  });
}

export const releaseLabel = (r: Release) => {
  if (r.state === 'available') return null;
  const date = r.releaseDate && !isPastDate(r.releaseDate) ? ` · ${r.releaseDate}` : '';
  return `Coming soon${r.price != null ? ` · $${r.price.toFixed(2)}` : ''}${date}`;
};

/** Seasonal sets whose window includes today, with their stories in order. */
export function activeSeasonalSets(today = new Date()): { set: SeasonalSet; stories: Story[] }[] {
  return seasonalSets
    .filter((set) => isInWindow(set, today))
    .map((set) => {
      const tagged = stories.filter((s) => s.season && set.seasons.includes(s.season));
      const ordered = (set.order ?? []).map((slug) => tagged.find((s) => s.slug === slug)).filter(Boolean) as Story[];
      const rest = tagged.filter((s) => !ordered.includes(s)).sort((a, b) => a.n - b.n);
      return { set, stories: [...ordered, ...rest] };
    })
    .filter((x) => x.stories.length > 0);
}
