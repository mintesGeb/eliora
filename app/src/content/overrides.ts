import type { AudioRef, BuyLink, Release } from './types';

/**
 * Hand-edited extras layered on top of the generated story/song data.
 * Keyed by story slug (folder name in ../episodes).
 *
 * AUDIO: the narration and song WAV/MP3 files are not in the repo (*.wav is gitignored).
 * Drop files into app/assets/audio/<slug>/ and wire them here, e.g.
 *   '05-creation': { narration: require('../../assets/audio/05-creation/narration.mp3'),
 *                    song: require('../../assets/audio/05-creation/song.mp3') },
 * or point at a hosted file: { narration: { uri: 'https://…/narration.mp3' } }.
 */
export type StoryOverride = {
  narration?: AudioRef;
  song?: AudioRef;
  pdf?: BuyLink;
  release?: Release;
};

export const overrides: Record<string, StoryOverride> = {
  '38-jairus-daughter': {
    narration: require('../../assets/audio/38-jairus-daughter/narration.m4a'),
    song: require('../../assets/audio/38-jairus-daughter/song.m4a'),
  },
  '39-jesus-is-baptized': {
    narration: require('../../assets/audio/39-jesus-is-baptized/narration.m4a'),
    song: require('../../assets/audio/39-jesus-is-baptized/song.m4a'),
  },
  '40-boy-jesus-temple': {
    narration: require('../../assets/audio/40-boy-jesus-temple/narration.m4a'),
    song: require('../../assets/audio/40-boy-jesus-temple/song.m4a'),
  },
  '41-jesus-washes-feet': {
    narration: require('../../assets/audio/41-jesus-washes-feet/narration.m4a'),
    song: require('../../assets/audio/41-jesus-washes-feet/song.m4a'),
  },
  '42-sower-and-seeds': {
    narration: require('../../assets/audio/42-sower-and-seeds/narration.m4a'),
    song: require('../../assets/audio/42-sower-and-seeds/song.m4a'),
  },
  '47-jesus-gives-his-life': {
    narration: require('../../assets/audio/47-jesus-gives-his-life/narration.m4a'),
    song: require('../../assets/audio/47-jesus-gives-his-life/song.m4a'),
  },
  // TODO(audio): wire real narration + song files per story.
  '48-the-mustard-seed': {
    narration: require('../../assets/audio/48-the-mustard-seed/narration.m4a'),
    song: require('../../assets/audio/48-the-mustard-seed/song.m4a'),
    // Not published on YouTube yet, but marked available so the audio can be tested in the app.
    release: { state: 'available' },
  },
};
