/**
 * Eliora content model. Everything in the app is data: adding a new release,
 * merch type or seasonal set means adding data to src/content, never new screens.
 */

export type Price = number; // USD, display only in v0 (no payments)

/** Release status shared by every item. Coming-soon items show but can't be played. */
export type Release =
  | { state: 'available'; sampleSeconds?: number }
  | { state: 'comingSoon'; price?: Price; releaseDate?: string };

/**
 * Sample switch (off by default): set `sampleSeconds` on an available item's release to let it play
 * only that long, followed by a gentle "get the full story" note. For later, when some content is sold.
 * Example in overrides.ts:  release: { state: 'available', sampleSeconds: 90 }
 */
export const sampleLimit = (r: Release): number | null => (r.state === 'available' && r.sampleSeconds ? r.sampleSeconds : null);

/** A link out of the app. Always opened behind the parent check. */
export type BuyLink = { url: string | null; price: Price | null; label?: string };

/** Resolved audio source: a bundled file or a URL (see content/assets.ts). null = not added yet. */
export type AudioRef = number | { uri: string } | null;

/** Parent guide from ../episodes/<slug>/guide.txt. */
export type Guide = {
  summary?: string;
  memoryLine?: string;
  questionsYoung?: string;
  questionsOlder?: string;
  prayer?: string;
  activity?: string;
  parentNote?: string;
};

export type Story = {
  id: string;
  n: number;
  slug: string;
  title: string;
  passage?: string | null;
  memoryLine?: string | null;
  /** Read-it-yourself script, one entry per paragraph. */
  script: string[] | null;
  /** Key into the picture registry. Still pictures only, never video. */
  pictureSetId: string | null;
  /** One song per story today; an array so more can be added later. */
  songIds: string[];
  guide?: Guide | null;
  youtubeUrl: string | null;
  season?: string | null;
  release: Release;
  /** Filled from overrides.ts */
  narration?: AudioRef;
  bookId?: string | null;
  pdf?: BuyLink;
};

export type Song = {
  id: string;
  title: string;
  /** Working subtitle, e.g. the chorus line while the official title is TBD. */
  subtitle?: string | null;
  storyId: string;
  lyrics: string[] | null;
  youtubeUrl: string | null;
  release: Release;
  audio?: AudioRef;
};

export type Book = {
  id: string;
  title: string;
  packId: string;
  /** Story ids in book order. TODO slots stay empty until real book data exists. */
  storyIds: string[];
  /** Story titles as printed in this book, keyed by story id. */
  storyTitles?: Record<string, string>;
  storySlots: number;
  print: BuyLink;
  pdf?: BuyLink;
};

export type Pack = { id: string; title: string; bookIds: string[]; print: BuyLink };

export type { Character } from './characters';
import type { Character } from './characters';

export type MerchItem = {
  id: string;
  name: string;
  characters: Character[];
  image: number | { uri: string } | null;
  variants: string[];
  price: Price | null;
  buy: BuyLink;
  release: Release;
};

/**
 * Generic collection: shop sections, seasonal story sets, parent PDFs, etc.
 * `kind` tells the screen which item list to read from.
 */
export type Collection = {
  id: string;
  title: string;
  kind: 'merch' | 'stories' | 'songs' | 'books' | 'downloads';
  itemIds: string[];
  blurb?: string;
};
