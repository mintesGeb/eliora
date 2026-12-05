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
  // TODO(audio): wire real narration + song files per story.
};
