import { books } from './books';
import { songs, stories, storyForSong } from './registry';
import type { Book, Song, Story } from './types';

/** Lower case, no accents or punctuation, single spaces: so "Jairus'" finds "jairus". */
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Every word typed must appear somewhere in the text. */
const matches = (text: string, words: string[]) => words.every((w) => text.includes(w));

const storyText = stories.map((s) => ({ s, t: norm(`${s.title} ${s.passage ?? ''} ${s.memoryLine ?? ''} ${String(s.n)}`) }));
const songText = songs.map((g) => ({ g, t: norm(`${g.title} ${g.subtitle ?? ''} ${storyForSong(g)?.title ?? ''}`), lyrics: norm((g.lyrics ?? []).join(' ')) }));
const bookText = books.map((b) => ({ b, t: norm(`${b.title} ${Object.values(b.storyTitles ?? {}).join(' ')}`) }));

export type SearchResults = { stories: Story[]; songs: Song[]; books: Book[]; lyricHits: Set<string> };

/** App-wide search: stories (title, Bible passage, memory line), songs (title, story, lyrics) and books. */
export function searchAll(query: string): SearchResults {
  const words = norm(query).split(' ').filter(Boolean);
  if (!words.length) return { stories: [], songs: [], books: [], lyricHits: new Set() };
  const lyricHits = new Set<string>();
  const songHits = songText.filter(({ g, t, lyrics }) => {
    if (matches(t, words)) return true;
    if (matches(lyrics, words)) { lyricHits.add(g.id); return true; }
    return false;
  }).map(({ g }) => g);
  // Title matches first, then lyric matches.
  songHits.sort((a, b) => Number(lyricHits.has(a.id)) - Number(lyricHits.has(b.id)));
  return {
    stories: storyText.filter(({ t }) => matches(t, words)).map(({ s }) => s),
    songs: songHits,
    books: bookText.filter(({ t }) => matches(t, words)).map(({ b }) => b),
    lyricHits,
  };
}

/** For narrowing one list: does this text match what was typed? */
export const textMatches = (text: string, query: string) => {
  const words = norm(query).split(' ').filter(Boolean);
  return !words.length || matches(norm(text), words);
};
