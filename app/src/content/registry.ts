import storiesJson from './generated/stories.json';
import songsJson from './generated/songs.json';
import { pictureSets } from './generated/pictures';
import { books, packs } from './books';
import { merchCollections, merchItems } from './merch';
import { overrides } from './overrides';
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

export const releaseLabel = (r: Release) =>
  r.state === 'available'
    ? null
    : `Coming soon${r.price != null ? ` · $${r.price.toFixed(2)}` : ''}${r.releaseDate ? ` · ${r.releaseDate}` : ''}`;
