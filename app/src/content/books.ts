import type { Book, Pack } from './types';

/**
 * 12 picture books in 4 packs of 3, with each book's 4 stories (slugs = folders in ../episodes),
 * as given by MG on 2026-12-05.
 * TODO(links): add print/PDF URLs and prices.
 */

/** Print format for "Get the book" copy (KDP decision). */
export const PRINT_FORMAT = {
  trim: '6.12 × 7.92 in paperback',
  note: 'Paperback picture book, 6.12 × 7.92 in, sold on Amazon.',
};

const emptyLink = { url: null, price: null };

const packDefs: { id: string; title: string; books: { title: string; stories: string[] }[] }[] = [
  { id: 'gods-people', title: "God's People (Old Testament)", books: [
    { title: 'In the Beginning', stories: ['05-creation', '02-noahs-ark', '11-joseph-and-his-coat', '06-baby-moses'] },
    { title: 'God Leads His People', stories: ['29-moses-and-the-burning-bush', '24-miriams-thank-you-dance', '28-joshua-and-jericho', '13-gideon'] },
    { title: 'Brave Hearts', stories: ['01-david-and-goliath', '14-elijah-and-the-ravens', '03-daniel', '15-queen-esther'] },
  ] },
  { id: 'jesus-comes', title: 'Jesus Comes', books: [
    { title: 'The First Christmas', stories: ['25-an-angel-visits-mary', '23-birth-of-jesus', '27-shepherds-and-angels', '26-wise-men-follow-the-star'] },
    { title: 'Jesus Grows Up', stories: ['31-zechariah-elizabeth-and-john', '32-josephs-dream', '40-boy-jesus-temple', '39-jesus-is-baptized'] },
    { title: 'Jesus and His Friends', stories: ['36-jesus-calls-the-fishermen', '37-water-into-wine', '07-jesus-calms-the-storm', '22-jesus-walks-on-water'] },
  ] },
  { id: 'jesus-loves-and-helps', title: 'Jesus Loves and Helps', books: [
    { title: "God's Great Love", stories: ['09-good-samaritan', '16-the-lost-sheep', '17-the-prodigal-son', '18-jesus-blesses-the-children'] },
    { title: 'Jesus Helps and Heals', stories: ['08-feeding-the-5000', '34-four-friends-and-the-roof', '38-jairus-daughter', '20-blind-bartimaeus'] },
    { title: 'Hearts That Love Jesus', stories: ['10-zacchaeus', '21-ten-thankful-friends', '45-woman-touched-cloak', '46-widows-two-coins'] },
  ] },
  { id: 'god-keeps-his-promise', title: 'God Keeps His Promise', books: [
    { title: 'Jesus Teaches Us', stories: ['42-sower-and-seeds', '43-wise-and-foolish-builders', '44-lost-coin', '48-the-mustard-seed'] },
    { title: 'He Is Alive!', stories: ['33-palm-sunday', '41-jesus-washes-feet', '47-jesus-gives-his-life', '35-he-is-alive'] },
    { title: 'God Never Gives Up', stories: ['12-ruth-and-naomi', '04-jonah', '19-pauls-shipwreck', '30-gods-best-gift'] },
  ] },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const books: Book[] = packDefs.flatMap((p) =>
  p.books.map(({ title, stories }) => ({
    id: `book-${slug(title)}`,
    title,
    packId: p.id,
    storyIds: stories.map((s) => `story-${s}`),
    storySlots: 4,
    print: { ...emptyLink, label: 'Buy print book' },
    pdf: { ...emptyLink, label: 'Buy book PDF' },
  })),
);

export const packs: Pack[] = packDefs.map((p) => ({
  id: p.id,
  title: p.title,
  bookIds: p.books.map((b) => `book-${slug(b.title)}`),
  print: { ...emptyLink, label: 'Buy the 3-book pack' },
}));
