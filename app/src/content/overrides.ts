import type { AssetKey } from './assets';
import type { BuyLink, Release } from './types';

/**
 * Hand-edited extras layered on top of the generated story/song data.
 * Keyed by story slug (folder name in ../episodes).
 *
 * AUDIO: drop files into app/assets/audio/<slug>/, run scripts/build_asset_map.py, and wire
 * them here by asset key, e.g.
 *   '05-creation': { narration: 'audio/05-creation/narration.m4a', song: 'audio/05-creation/song.m4a' },
 * The same key is the file's path in Cloudflare R2 once files load from there (see src/config.ts).
 */
export type StoryOverride = {
  narration?: AssetKey;
  song?: AssetKey;
  songTitle?: string;
  songSubtitle?: string;
  pdf?: BuyLink;
  release?: Release;
};

export const overrides: Record<string, StoryOverride> = {
  // Song titles missing from episodes.json: the titles printed in the picture books (MG, 2026-12-05).
  // 18: the YouTube chat guessed 'Jesus Has a Lap for You' (unconfirmed); keep the book title.
  '15-queen-esther': { songTitle: 'Brave Queen Esther' },
  '16-the-lost-sheep': { songTitle: 'One Little Lamb' },
  '17-the-prodigal-son': { songTitle: 'Welcome Home' },
  '18-jesus-blesses-the-children': { songTitle: 'Let the Children Come' },
  '19-pauls-shipwreck': { songTitle: 'Safe in the Storm' },
  '20-blind-bartimaeus': { songTitle: 'Jesus Hears Me' },
  '21-ten-thankful-friends': { songTitle: 'Thank You, Jesus' },

  '38-jairus-daughter': {
    narration: 'audio/38-jairus-daughter/narration.m4a',
    song: 'audio/38-jairus-daughter/song.m4a',
    release: { state: 'available' }, // playable for testing before YouTube release (MG, 2026-12-05)
  },
  '39-jesus-is-baptized': {
    narration: 'audio/39-jesus-is-baptized/narration.m4a',
    song: 'audio/39-jesus-is-baptized/song.m4a',
    release: { state: 'available' }, // playable for testing before YouTube release (MG, 2026-12-05)
  },
  '40-boy-jesus-temple': {
    narration: 'audio/40-boy-jesus-temple/narration.m4a',
    song: 'audio/40-boy-jesus-temple/song.m4a',
    release: { state: 'available' }, // playable for testing before YouTube release (MG, 2026-12-05)
  },
  '41-jesus-washes-feet': {
    narration: 'audio/41-jesus-washes-feet/narration.m4a',
    song: 'audio/41-jesus-washes-feet/song.m4a',
    release: { state: 'available' }, // playable for testing before YouTube release (MG, 2026-12-05)
  },
  '42-sower-and-seeds': {
    narration: 'audio/42-sower-and-seeds/narration.m4a',
    song: 'audio/42-sower-and-seeds/song.m4a',
    release: { state: 'available' }, // playable for testing before YouTube release (MG, 2026-12-05)
  },
  '47-jesus-gives-his-life': {
    narration: 'audio/47-jesus-gives-his-life/narration.m4a',
    song: 'audio/47-jesus-gives-his-life/song.m4a',
  },
  // TODO(audio): wire real narration + song files per story.
  '48-the-mustard-seed': {
    narration: 'audio/48-the-mustard-seed/narration.m4a',
    song: 'audio/48-the-mustard-seed/song.m4a',
    // Not published on YouTube yet, but marked available so the audio can be tested in the app.
    release: { state: 'available' },
  },
};
