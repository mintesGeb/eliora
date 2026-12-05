import type { Book, Pack } from './types';

/**
 * 12 picture books in 4 packs of 3. Titles from the brief.
 * TODO(book data): no book→story mapping exists in the repo yet. Fill `storyIds`
 * (4 per book, ids like 'story-01-david-and-goliath') from the real book files.
 * Do not guess.
 * TODO(links): add print/PDF URLs and prices.
 */

/** Print format for "Get the book" copy (KDP decision). */
export const PRINT_FORMAT = {
  trim: '6.12 × 7.92 in paperback',
  note: 'Paperback picture book, 6.12 × 7.92 in, sold on Amazon.',
};

const emptyLink = { url: null, price: null };

const packDefs: { id: string; title: string; books: string[] }[] = [
  { id: 'old-testament', title: 'Old Testament', books: ['In the Beginning', 'God Leads His People', 'Brave Hearts'] },
  { id: 'jesus-is-born', title: 'Jesus Is Born', books: ['The First Christmas', 'Waiting for Jesus', 'Jesus and His Friends'] },
  { id: 'jesus-loves-and-helps', title: 'Jesus Loves and Helps', books: ["God's Great Love", 'Jesus Helps and Heals', 'Hearts That Love Jesus'] },
  { id: 'jesus-teaches-and-lives', title: 'Jesus Teaches and Lives', books: ['Jesus Teaches Us', 'He Is Alive!', 'God Never Gives Up'] },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const books: Book[] = packDefs.flatMap((p) =>
  p.books.map((title) => ({
    id: `book-${slug(title)}`,
    title,
    packId: p.id,
    storyIds: [], // TODO(book data)
    storySlots: 4,
    print: { ...emptyLink, label: 'Buy print book' },
    pdf: { ...emptyLink, label: 'Buy book PDF' },
  })),
);

export const packs: Pack[] = packDefs.map((p) => ({
  id: p.id,
  title: p.title,
  bookIds: p.books.map((t) => `book-${slug(t)}`),
  print: { ...emptyLink, label: 'Buy the 3-book pack' },
}));
