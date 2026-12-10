import storiesJson from './generated/stories.json';
import songsJson from './generated/songs.json';
import { storyCovers, storyCoversFull } from './generated/covers';
import { cleanSpreads } from './generated/cleanSpreads';
import { storyTimeline } from './generated/storyTimeline';
import { pictureCovers, pictureSets } from './generated/pictures';
import { bookPages, type BookStoryPages } from './generated/bookPages';
import { books, packs } from './books';
import { merchCollections, merchItems } from './merch';
import { overrides } from './overrides';
import { asset, assetList, type Img } from './assets';
import { isInWindow, seasonalSets, type SeasonalSet } from './seasons';
import type { Book, Release, Song, Story } from './types';
import { itemKey, remoteRelease, seeAllOn } from './releaseControl';

const DEFAULT_PDF_PRICE = null; // TODO: single-story PDF price

/** Release state that admins set in the app wins over the one in the content files. */
const withRelease = <T extends object>(item: T, key: string, base: Release): T & { release: Release } =>
  Object.defineProperty(item, 'release', { get: () => remoteRelease(key) ?? base, enumerable: true, configurable: true }) as T & { release: Release };

export const stories: Story[] = (storiesJson as Story[]).map((s) => {
  const o = overrides[s.slug] ?? {};
  const bookId = books.find((b) => b.storyIds.includes(s.id))?.id ?? null;
  const { release: _base, ...rest } = s;
  return withRelease({
    ...rest,
    narration: asset(o.narration),
    bookId,
    pdf: o.pdf ?? { url: null, price: DEFAULT_PDF_PRICE, label: 'Buy this story (PDF)' },
  }, itemKey('story', s.slug), o.release ?? s.release) as Story;
});

export const songs: Song[] = (songsJson as Song[]).map((g) => {
  const story = stories.find((s) => s.id === g.storyId);
  const o = story ? overrides[story.slug] ?? {} : {};
  const { release: _base, ...rest } = g;
  return withRelease({ ...rest, title: o.songTitle ?? g.title, subtitle: o.songSubtitle ?? null, audio: asset(o.song), lyrics: o.songLyrics ?? g.lyrics },
    itemKey('song', story?.slug ?? g.storyId), o.songRelease ?? o.release ?? g.release) as Song;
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

/** The story's pages in its printed book (title page, picture spreads, prayer page), if it has a book. */
export function bookPagesFor(story: Story): BookStoryPages | null {
  if (!story.bookId) return null;
  const pages = bookPages[story.bookId];
  const idx = getBook(story.bookId)?.storyIds.indexOf(story.id) ?? -1;
  return pages && idx >= 0 ? pages.stories[idx] ?? null : null;
}

/**
 * Still pictures for a story, in order. Episode scene sets (24 pictures, eps 38-42) come first;
 * otherwise the picture spreads from the printed book. Empty = show the book-colour cover art.
 */
export const picturesFor = (storyId: string): Img[] => {
  const s = getStory(storyId);
  if (!s) return [];
  if (hasSceneSet(s)) return assetList(pictureSets[s.pictureSetId!]);
  // Book pages, without the printed text where a clean copy exists.
  return assetList(bookPagesFor(s)?.spreads?.map((k) => cleanSpreads[k] ?? k));
};

/**
 * True when a story's player pictures are its book pages (a fallback: there's no scene set made
 * for it). Those get a slow pan and zoom so they don't sit still for minutes.
 */
export const picturesAreBookArt = (storyId: string): boolean => {
  const s = getStory(storyId);
  return !!s && !hasSceneSet(s) && !!bookPagesFor(s)?.spreads?.length;
};

/** A real scene set (a picture for each part of the story), not just a title picture or two. */
const hasSceneSet = (s: Story) => !!s.pictureSetId && (pictureSets[s.pictureSetId]?.length ?? 0) >= 6;

/** Porch pictures (Grandpa Sol, Zara, Eli and Pip, from the scene sets) for the talk before and after the story. */
const PORCH_WELCOME = ['pictures/01-david-and-goliath/01.jpg', 'pictures/03-daniel/01.jpg', 'pictures/05-creation/01.jpg'];
const PORCH_GOODNIGHT = ['pictures/01-david-and-goliath/24.jpg', 'pictures/03-daniel/24.jpg', 'pictures/05-creation/24.jpg'];

/**
 * Pictures for Grandpa's narration, and which one shows at a given point (0..1 of the recording).
 * With book pages, the porch shows while Grandpa talks with the kids first, the pages only while
 * the Bible story is told, and the porch again when he turns back to the kids. Scene sets
 * already follow the episode, so they're spread evenly as before.
 */
export function narrationPictures(storyId: string): { pictures: Img[]; pageAt: (share: number) => number } {
  const s = getStory(storyId);
  const pages = picturesFor(storyId);
  const even = (n: number) => (share: number) => Math.max(0, Math.min(n - 1, Math.floor(share * n)));
  const t = s ? storyTimeline[s.slug] : undefined;
  if (!s || !t || !picturesAreBookArt(storyId) || !pages.length) return { pictures: pages, pageAt: even(pages.length) };
  const k = (s.n ?? 0) % PORCH_WELCOME.length;
  const welcome = asset(PORCH_WELCOME[k]);
  const goodnight = t.backToKids < 0.995 ? asset(PORCH_GOODNIGHT[k]) : null;
  const pictures = [...(welcome ? [welcome] : []), ...pages, ...(goodnight ? [goodnight] : [])];
  const first = welcome ? 1 : 0;
  return {
    pictures,
    pageAt: (share) => {
      if (welcome && share < t.storyStarts) return 0;
      if (goodnight && share >= t.backToKids) return pictures.length - 1;
      const f = (share - t.storyStarts) / Math.max(0.01, t.backToKids - t.storyStarts);
      return first + Math.max(0, Math.min(pages.length - 1, Math.floor(f * pages.length)));
    },
  };
}

/**
 * Wide cover (Tonight hero, story page): a Krea scene from the Bible story itself, never the
 * porch/intro frames with Grandpa Sol or the YouTube thumbnail. Comes from ep<nn>/cover.txt, else the
 * hand-picks below (38-42); other stories use a cover cut from their print book's Krea art
 * (scripts/make_covers.py), and failing that
 * without a pick use the first picture spread from the printed book.
 */
// Covers from episode video scenes are no longer used: 38-42's video scenes were made in ChatGPT and
// don't match the Krea book art, so those stories use book-art covers like the rest.
const SCENE_COVER: Record<string, number> = {};
export const storyHeroImage = (story: Story): Img | undefined => {
  const set = story.pictureSetId ? pictureSets[story.pictureSetId] : undefined;
  const pick = story.pictureSetId ? pictureCovers[story.pictureSetId] ?? SCENE_COVER[story.pictureSetId] : undefined;
  if (set && pick !== undefined && set[pick]) return asset(set[pick]) ?? undefined;
  const cut = storyCovers[story.slug];
  if (cut) return asset(cut) ?? undefined;
  return assetList(bookPagesFor(story)?.spreads)[0] ?? storyCoverImage(story);
};

/**
 * The story's picture at full page height, when its hero picture is book art (not a scene set),
 * so it can be moved up or down in any frame to the admin's chosen framing.
 */
export const storyFramedImage = (story: Story): { img: Img; w: number; h: number } | undefined => {
  const pick = story.pictureSetId ? pictureCovers[story.pictureSetId] ?? SCENE_COVER[story.pictureSetId] : undefined;
  if (pick !== undefined) return undefined;
  const f = storyCoversFull[story.slug];
  const img = f ? asset(f.key) : undefined;
  return f && img ? { img, w: f.w, h: f.h } : undefined;
};

/** Portrait cover for cards: the story's title page from the printed book. */
export const storyCoverImage = (story: Story): Img | undefined => asset(bookPagesFor(story)?.titlePage) ?? picturesFor(story.id)[0];

/** Every file a story needs to play with no connection: pictures, narration, song, title page. */
export function storyAssetKeys(story: Story): string[] {
  const o = overrides[story.slug] ?? {};
  const set = hasSceneSet(story) ? pictureSets[story.pictureSetId!] ?? [] : [];
  const pages = bookPagesFor(story);
  const clean = (pages?.spreads ?? []).map((k) => cleanSpreads[k] ?? k);
  const keys = [o.narration, o.song, ...set, ...(set.length ? [] : clean), ...(set.length ? [] : [...PORCH_WELCOME, ...PORCH_GOODNIGHT]), pages?.titlePage];
  return [...new Set(keys.filter((k): k is string => !!k))];
}

/** Front cover of a printed book. */
export const bookCoverImage = (bookId: string): Img | null => asset(bookPages[bookId]?.cover);

/** Every page of a book in reading order, for the in-app book reader. */
export type ReaderPage = { image: Img; kind: 'cover' | 'contents' | 'title' | 'spread' | 'pray'; storyIndex?: number };
export function readerPages(bookId: string): ReaderPage[] {
  const b = bookPages[bookId];
  if (!b) return [];
  const out: ReaderPage[] = [];
  const add = (key: string | null | undefined, kind: ReaderPage['kind'], storyIndex?: number) => {
    const image = asset(key);
    if (image) out.push({ image, kind, storyIndex });
  };
  add(b.cover, 'cover');
  add(b.contents, 'contents');
  b.stories.forEach((st, i) => {
    add(st.titlePage, 'title', i);
    st.spreads.forEach((k) => add(k, 'spread', i));
    add(st.pray, 'pray', i);
  });
  return out;
}

export const isPlayable = (r: Release) => r.state === 'available' || seeAllOn();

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
