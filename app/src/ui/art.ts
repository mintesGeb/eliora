import type { IconName } from './theme';
import { getBook } from '@/content/registry';
import type { Story } from '@/content/types';

/**
 * Cover art for stories that have no pictures yet: each book has its own colour and icon,
 * so a shelf of stories reads like a shelf of books. Real pictures always win when present.
 */
export type Art = { colors: [string, string]; icon: IconName };

const BOOK_ART: Record<string, Art> = {
  'book-in-the-beginning': { colors: ['#2F8C74', '#0F3634'], icon: 'earth' },
  'book-god-leads-his-people': { colors: ['#C86A2E', '#45190E'], icon: 'flame' },
  'book-brave-hearts': { colors: ['#4767C2', '#141C46'], icon: 'shield' },
  'book-the-first-christmas': { colors: ['#D1A63E', '#3A280B'], icon: 'star' },
  'book-jesus-grows-up': { colors: ['#4FA3BC', '#0F3346'], icon: 'sunny' },
  'book-jesus-and-his-friends': { colors: ['#3376B0', '#0B223E'], icon: 'boat' },
  'book-god-s-great-love': { colors: ['#C9506F', '#421128'], icon: 'heart' },
  'book-jesus-helps-and-heals': { colors: ['#5FA356', '#183617'], icon: 'hand-left' },
  'book-hearts-that-love-jesus': { colors: ['#B95C86', '#3A132D'], icon: 'people' },
  'book-jesus-teaches-us': { colors: ['#86A43F', '#24300D'], icon: 'leaf' },
  'book-he-is-alive': { colors: ['#E0913F', '#48200C'], icon: 'flower' },
  'book-god-never-gives-up': { colors: ['#7061BC', '#1D1644'], icon: 'infinite' },
};
const DEFAULT_ART: Art = { colors: ['#3A3F7A', '#151833'], icon: 'book' };

export const bookArt = (bookId?: string | null): Art => (bookId && BOOK_ART[bookId]) || DEFAULT_ART;
export const storyArt = (story: Story): Art => bookArt(story.bookId);
export const bookTitleFor = (story: Story) => (story.bookId ? getBook(story.bookId)?.title : undefined);

/** Shop colours per main character. */
export const CHARACTER_COLORS: Record<string, [string, string]> = {
  Zara: ['#D9708F', '#4A1830'],
  Eli: ['#4FA3BC', '#0F3346'],
  'Grandpa Sol': ['#D1A63E', '#3A280B'],
  Pip: ['#8FB3C8', '#1E3344'],
};
