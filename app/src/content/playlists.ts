import { songs, stories } from './registry';
import type { Song } from './types';
import type { IconName } from '@/ui/theme';

/**
 * Ready-made song playlists every family starts with. Their songs come from the stories
 * (season, Bible book), so new songs join the right playlist by themselves. A family can hide
 * any of these; Favorites is always there.
 */
export type ListStyle = { icon: IconName; colors: [string, string] };
export type DefaultPlaylist = ListStyle & { id: string; name: string; blurb: string; songIds: () => string[] };

const OT_BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings',
  '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalm', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Isaiah', 'Jeremiah', 'Daniel', 'Jonah', 'Micah'];
const GOSPELS = ['Matthew', 'Mark', 'Luke', 'John'];
const bookOf = (passage?: string | null) => (passage ?? '').match(/^(\d\s)?[A-Za-z]+/)?.[0] ?? '';
const storyOf = (g: Song) => stories.find((s) => s.id === g.storyId);
const pick = (test: (g: Song) => boolean) => () => songs.filter(test).map((g) => g.id);

/** Gentle songs for winding down, chosen by hand. */
const CALM = ['peace, be still', 'daniel prayed', 'stay close', 'do not be afraid', 'jesus loves me so much', 'god is with me',
  'little seed, big tree', 'god with us', 'love one another', 'keep my eyes on jesus', "god's perfect time"];

export const FAVORITES_ID = 'favorites';
export const favoritesStyle: ListStyle = { icon: 'heart', colors: ['#E8607A', '#9C2F55'] };

export const defaultPlaylists: DefaultPlaylist[] = [
  { id: 'christmas', name: 'Christmas & Advent', blurb: 'From the angel’s visit to the wise men', icon: 'star', colors: ['#D9483B', '#7A1E2B'],
    songIds: pick((g) => ['advent', 'christmas'].includes(storyOf(g)?.season ?? '')) },
  { id: 'jesus', name: 'Songs about Jesus', blurb: 'His miracles, His stories, His love', icon: 'sunny', colors: ['#F4C25B', '#C9772E'],
    songIds: pick((g) => { const s = storyOf(g); return !!s && GOSPELS.includes(bookOf(s.passage)) && !['advent', 'christmas'].includes(s.season ?? ''); }) },
  { id: 'old-testament', name: 'Old Testament heroes', blurb: 'Noah, Moses, David, Daniel and more', icon: 'shield', colors: ['#4E8C6A', '#1F4A3A'],
    songIds: pick((g) => OT_BOOKS.includes(bookOf(storyOf(g)?.passage))) },
  { id: 'bedtime', name: 'Bedtime & calm', blurb: 'Gentle songs for winding down', icon: 'moon', colors: ['#5A64B8', '#232A66'],
    songIds: pick((g) => CALM.some((t) => g.title.toLowerCase().startsWith(t))) },
];

/** Colours for a family's own playlists, picked in turn. */
export const ownStyles: ListStyle[] = [
  { icon: 'musical-notes', colors: ['#3FA7B5', '#1C5866'] },
  { icon: 'musical-notes', colors: ['#B86ADB', '#5B2A7A'] },
  { icon: 'musical-notes', colors: ['#E0904A', '#8A4317'] },
  { icon: 'musical-notes', colors: ['#6B9E3F', '#34561C'] },
];
