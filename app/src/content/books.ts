import type { Book, Pack } from './types';

/**
 * 12 picture books in 4 packs of 3, with each book's 4 stories, as given by MG on 2026-12-05.
 * Each story is [episode slug (folder in ../episodes), title as printed in the book].
 * Book screens show the book title; story screens show the episode title.
 * OPEN: MG to decide which title wins everywhere.
 * TODO(links): add print/PDF URLs and prices (books not published yet).
 */

/** Print format for "Get the book" copy (KDP decision). */
export const PRINT_FORMAT = {
  trim: '6.12 × 7.92 in paperback',
  note: 'Paperback picture book, 6.12 × 7.92 in, sold on Amazon.',
};

const emptyLink = { url: null, price: null };

type S = [slug: string, bookTitle: string];
const packDefs: { id: string; title: string; books: { title: string; stories: S[] }[] }[] = [
  { id: 'gods-people', title: "God's People (Old Testament)", books: [
    { title: 'In the Beginning', stories: [['05-creation', 'Creation'], ['02-noahs-ark', "Noah's Ark"], ['11-joseph-and-his-coat', 'Joseph and His Coat'], ['06-baby-moses', 'Baby Moses']] },
    { title: 'God Leads His People', stories: [['29-moses-and-the-burning-bush', 'Moses and the Burning Bush'], ['24-miriams-thank-you-dance', "Miriam's Thank-You Dance"], ['28-joshua-and-jericho', 'Joshua and the Walls of Jericho'], ['13-gideon', 'Gideon']] },
    { title: 'Brave Hearts', stories: [['01-david-and-goliath', 'David and Goliath'], ['14-elijah-and-the-ravens', 'Elijah and the Ravens'], ['03-daniel', "Daniel in the Lions' Den"], ['15-queen-esther', 'Queen Esther']] },
  ] },
  { id: 'jesus-comes', title: 'Jesus Comes', books: [
    { title: 'The First Christmas', stories: [['25-an-angel-visits-mary', 'An Angel Visits Mary'], ['23-birth-of-jesus', 'The Birth of Jesus'], ['27-shepherds-and-angels', 'The Shepherds and the Angels'], ['26-wise-men-follow-the-star', 'The Wise Men Follow the Star']] },
    { title: 'Jesus Grows Up', stories: [['31-zechariah-elizabeth-and-john', 'Zechariah and Baby John'], ['32-josephs-dream', "Joseph's Dream"], ['40-boy-jesus-temple', 'Boy Jesus in the Temple'], ['39-jesus-is-baptized', 'Jesus Is Baptized']] },
    { title: 'Jesus and His Friends', stories: [['36-jesus-calls-the-fishermen', 'Jesus Calls the Fishermen'], ['37-water-into-wine', 'Water into Wine'], ['07-jesus-calms-the-storm', 'Jesus Calms the Storm'], ['22-jesus-walks-on-water', 'Jesus Walks on Water']] },
  ] },
  { id: 'jesus-loves-and-helps', title: 'Jesus Loves and Helps', books: [
    { title: "God's Great Love", stories: [['09-good-samaritan', 'The Good Samaritan'], ['16-the-lost-sheep', 'The Lost Sheep'], ['17-the-prodigal-son', 'The Prodigal Son'], ['18-jesus-blesses-the-children', 'Jesus Blesses the Children']] },
    { title: 'Jesus Helps and Heals', stories: [['08-feeding-the-5000', 'Five Loaves and Two Fish'], ['34-four-friends-and-the-roof', 'Four Friends and the Roof'], ['38-jairus-daughter', "Jairus' Little Girl"], ['20-blind-bartimaeus', 'Blind Bartimaeus']] },
    { title: 'Hearts That Love Jesus', stories: [['10-zacchaeus', 'Zacchaeus'], ['21-ten-thankful-friends', 'Ten Thankful Friends'], ['45-woman-touched-cloak', 'Just One Touch'], ['46-widows-two-coins', "The Widow's Two Coins"]] },
  ] },
  { id: 'god-keeps-his-promise', title: 'God Keeps His Promise', books: [
    { title: 'Jesus Teaches Us', stories: [['42-sower-and-seeds', 'The Sower and the Seeds'], ['43-wise-and-foolish-builders', 'The Wise and Foolish Builders'], ['44-lost-coin', 'The Lost Coin'], ['48-the-mustard-seed', 'The Mustard Seed']] },
    { title: 'He Is Alive!', stories: [['33-palm-sunday', 'Jesus Rides Into Jerusalem'], ['41-jesus-washes-feet', "Jesus Washes His Friends' Feet"], ['47-jesus-gives-his-life', 'Jesus Gives His Life'], ['35-he-is-alive', 'He Is Alive!']] },
    { title: 'God Never Gives Up', stories: [['12-ruth-and-naomi', 'Ruth and Naomi'], ['04-jonah', 'Jonah and the Big Fish'], ['19-pauls-shipwreck', "Paul's Shipwreck"], ['30-gods-best-gift', "God's Best Gift"]] },
  ] },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const books: Book[] = packDefs.flatMap((p) =>
  p.books.map(({ title, stories }) => ({
    id: `book-${slug(title)}`,
    title,
    packId: p.id,
    storyIds: stories.map(([s]) => `story-${s}`),
    storyTitles: Object.fromEntries(stories.map(([s, t]) => [`story-${s}`, t])),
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
