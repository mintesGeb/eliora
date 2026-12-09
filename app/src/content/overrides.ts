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
  /** Release state for the song alone (a song can come out before its story). */
  songRelease?: Release;
  /** Song words, when episodes.json has none: sections like "[Chorus]\nline\nline". */
  songLyrics?: string[];
};

export const overrides: Record<string, StoryOverride> = {
  // Song 1: words from the Suno song (incoming/songs/01 lyrics.txt); audio still to come.
  '01-david-and-goliath': { narration: 'audio/01-david-and-goliath/narration.m4a', song: 'audio/01-david-and-goliath/song.m4a', songLyrics: ["[Verse 1]\nThere was a giant, tall and strong\nHe shouted loud all day long\nBut David said, \"I will not fear!\nMy God is big, my God is here!\"", "[Chorus]\nLittle stone, big God!\nSwing it round and round!\nLittle stone, big God!\nAnd the giant fell down!", "[Verse 2]\nWhen I feel small and things are scary\nGod is with me, I don't worry\nGod is big, and I am brave!\nGod is big, and I am brave!", "[Chorus]\nLittle stone, big God!\nSwing it round and round!\nLittle stone, big God!\nAnd the giant fell down!", "[Chorus - faster]\nLittle stone, big God!\nSwing it round and round!\nLittle stone, big God!\nAnd the giant fell down!", "[Outro]\nGod is big... and I am brave!"] },
  // Songs 2-14: Suno takes used in the videos (uploaded to incoming/songs, 2026-12-06).
  '02-noahs-ark': { narration: 'audio/02-noahs-ark/narration.m4a', song: 'audio/02-noahs-ark/song.m4a', songLyrics: ["[Verse 1]\nNoah built a boat so big\nHammer, hammer, bang bang bang!\nGod said, \"Bring the animals in\"\nAnd the animals came...", "[Chorus]\nTwo by two, two by two!\nElephants stomp and the kangaroos too!\nTwo by two, two by two!\nGod keeps His promise to me and you!", "[Verse 2]\nPitter patter came the rain\nThen the sun came out again\nRed and orange, green and blue\nA rainbow promise just for you!", "[Chorus]\nTwo by two, two by two!\nElephants stomp and the kangaroos too!\nTwo by two, two by two!\nGod keeps His promise to me and you!", "[Chorus - faster]\nTwo by two, two by two!\nElephants stomp and the kangaroos too!\nTwo by two, two by two!\nGod keeps His promise to me and you!", "[Outro]\nGod keeps His promises!"] },
  '03-daniel': { narration: 'audio/03-daniel/narration.m4a', song: 'audio/03-daniel/song.m4a' },
  '04-jonah': { narration: 'audio/04-jonah/narration.m4a', song: 'audio/04-jonah/song.m4a' },
  '05-creation': { narration: 'audio/05-creation/narration.m4a', song: 'audio/05-creation/song.m4a' },
  '06-baby-moses': { narration: 'audio/06-baby-moses/narration.m4a', song: 'audio/06-baby-moses/song.m4a' },
  '07-jesus-calms-the-storm': { narration: 'audio/07-jesus-calms-the-storm/narration.m4a', song: 'audio/07-jesus-calms-the-storm/song.m4a' },
  '08-feeding-the-5000': { narration: 'audio/08-feeding-the-5000/narration.m4a', song: 'audio/08-feeding-the-5000/song.m4a' },
  '09-good-samaritan': { narration: 'audio/09-good-samaritan/narration.m4a', song: 'audio/09-good-samaritan/song.m4a' },
  '10-zacchaeus': { narration: 'audio/10-zacchaeus/narration.m4a', song: 'audio/10-zacchaeus/song.m4a' },
  '11-joseph-and-his-coat': { narration: 'audio/11-joseph-and-his-coat/narration.m4a', song: 'audio/11-joseph-and-his-coat/song.m4a' },
  '12-ruth-and-naomi': { narration: 'audio/12-ruth-and-naomi/narration.m4a', song: 'audio/12-ruth-and-naomi/song.m4a' },
  '13-gideon': { narration: 'audio/13-gideon/narration.m4a', song: 'audio/13-gideon/song.m4a' },
  '14-elijah-and-the-ravens': { narration: 'audio/14-elijah-and-the-ravens/narration.m4a', song: 'audio/14-elijah-and-the-ravens/song.m4a' },

  // Song titles missing from episodes.json: the titles printed in the picture books (MG, 2026-12-05).
  // 18: the YouTube chat guessed 'Jesus Has a Lap for You' (unconfirmed); keep the book title.
  '15-queen-esther': { songTitle: 'Brave Queen Esther', narration: 'audio/15-queen-esther/narration.m4a', song: 'audio/15-queen-esther/song.m4a' },
  '16-the-lost-sheep': { songTitle: 'One Little Lamb', narration: 'audio/16-the-lost-sheep/narration.m4a', song: 'audio/16-the-lost-sheep/song.m4a' },
  '17-the-prodigal-son': { songTitle: 'Welcome Home', narration: 'audio/17-the-prodigal-son/narration.m4a', song: 'audio/17-the-prodigal-son/song.m4a' },
  '18-jesus-blesses-the-children': { songTitle: 'Let the Children Come', narration: 'audio/18-jesus-blesses-the-children/narration.m4a', song: 'audio/18-jesus-blesses-the-children/song.m4a', songRelease: { state: 'available' } },
  '19-pauls-shipwreck': { songTitle: 'Safe in the Storm', narration: 'audio/19-pauls-shipwreck/narration.m4a', song: 'audio/19-pauls-shipwreck/song.m4a', songRelease: { state: 'available' } },
  '20-blind-bartimaeus': { songTitle: 'Jesus Hears Me', narration: 'audio/20-blind-bartimaeus/narration.m4a', song: 'audio/20-blind-bartimaeus/song.m4a', songRelease: { state: 'available' } },
  '21-ten-thankful-friends': { songTitle: 'Thank You, Jesus', narration: 'audio/21-ten-thankful-friends/narration.m4a', song: 'audio/21-ten-thankful-friends/song.m4a', songRelease: { state: 'available' } },

  // Songs 23-37: audio taken from the song videos on the media branch (vids/epNN_song.mp4).
  // Songs 18-21, 23-37 and 47 play now while their stories stay locked (MG, 2026-12-06).
  '23-birth-of-jesus': { narration: 'audio/23-birth-of-jesus/narration.m4a', song: 'audio/23-birth-of-jesus/song.m4a', songRelease: { state: 'available' } },
  '24-miriams-thank-you-dance': { narration: 'audio/24-miriams-thank-you-dance/narration.m4a', song: 'audio/24-miriams-thank-you-dance/song.m4a', songRelease: { state: 'available' } },
  '25-an-angel-visits-mary': { narration: 'audio/25-an-angel-visits-mary/narration.m4a', song: 'audio/25-an-angel-visits-mary/song.m4a', songRelease: { state: 'available' } },
  '26-wise-men-follow-the-star': { narration: 'audio/26-wise-men-follow-the-star/narration.m4a', song: 'audio/26-wise-men-follow-the-star/song.m4a', songRelease: { state: 'available' } },
  '27-shepherds-and-angels': { narration: 'audio/27-shepherds-and-angels/narration.m4a', song: 'audio/27-shepherds-and-angels/song.m4a', songRelease: { state: 'available' } },
  '28-joshua-and-jericho': { narration: 'audio/28-joshua-and-jericho/narration.m4a', song: 'audio/28-joshua-and-jericho/song.m4a', songRelease: { state: 'available' } },
  '29-moses-and-the-burning-bush': { narration: 'audio/29-moses-and-the-burning-bush/narration.m4a', song: 'audio/29-moses-and-the-burning-bush/song.m4a', songRelease: { state: 'available' } },
  '30-gods-best-gift': { narration: 'audio/30-gods-best-gift/narration.m4a', song: 'audio/30-gods-best-gift/song.m4a', songRelease: { state: 'available' } },
  '31-zechariah-elizabeth-and-john': { narration: 'audio/31-zechariah-elizabeth-and-john/narration.m4a', song: 'audio/31-zechariah-elizabeth-and-john/song.m4a', songRelease: { state: 'available' } },
  '32-josephs-dream': { narration: 'audio/32-josephs-dream/narration.m4a', song: 'audio/32-josephs-dream/song.m4a', songRelease: { state: 'available' } },
  '33-palm-sunday': { narration: 'audio/33-palm-sunday/narration.m4a', song: 'audio/33-palm-sunday/song.m4a', songRelease: { state: 'available' } },
  '34-four-friends-and-the-roof': { narration: 'audio/34-four-friends-and-the-roof/narration.m4a', song: 'audio/34-four-friends-and-the-roof/song.m4a', songRelease: { state: 'available' } },
  '35-he-is-alive': { narration: 'audio/35-he-is-alive/narration.m4a', song: 'audio/35-he-is-alive/song.m4a', songRelease: { state: 'available' } },
  '36-jesus-calls-the-fishermen': { narration: 'audio/36-jesus-calls-the-fishermen/narration.m4a', song: 'audio/36-jesus-calls-the-fishermen/song.m4a', songRelease: { state: 'available' } },
  '37-water-into-wine': { narration: 'audio/37-water-into-wine/narration.m4a', song: 'audio/37-water-into-wine/song.m4a', songRelease: { state: 'available' } },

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
  '22-jesus-walks-on-water': { narration: 'audio/22-jesus-walks-on-water/narration.m4a', song: 'audio/22-jesus-walks-on-water/song.m4a' },
  '43-wise-and-foolish-builders': { narration: 'audio/43-wise-and-foolish-builders/narration.m4a', song: 'audio/43-wise-and-foolish-builders/song.m4a' },
  '44-lost-coin': { narration: 'audio/44-lost-coin/narration.m4a', song: 'audio/44-lost-coin/song.m4a' },
  '45-woman-touched-cloak': { narration: 'audio/45-woman-touched-cloak/narration.m4a', song: 'audio/45-woman-touched-cloak/song.m4a' },
  '46-widows-two-coins': { narration: 'audio/46-widows-two-coins/narration.m4a', song: 'audio/46-widows-two-coins/song.m4a' },
  '42-sower-and-seeds': {
    narration: 'audio/42-sower-and-seeds/narration.m4a',
    song: 'audio/42-sower-and-seeds/song.m4a',
    release: { state: 'available' }, // playable for testing before YouTube release (MG, 2026-12-05)
  },
  '47-jesus-gives-his-life': {
    songRelease: { state: 'available' }, // song out before the story (MG, 2026-12-06)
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
