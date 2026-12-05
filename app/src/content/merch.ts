import { CHARACTERS, GRANDPA, KID_NAMES, LAMB } from './characters';
import type { Collection, MerchItem } from './types';

/** PLACEHOLDER merch. No real products, images or prices yet. Payments are not wired. */
const ph = (id: string, name: string, characters: MerchItem['characters'], variants: string[]): MerchItem => ({
  id,
  name,
  characters,
  image: null, // TODO: product photo
  variants,
  price: null, // TODO
  buy: { url: null, price: null, label: 'Buy' },
  release: { state: 'comingSoon' },
});

const [kid1, kid2] = KID_NAMES;
const kidSizes = ['2T', '3T', '4T', '5T'];

// Ids are stable and name-free, so renaming the kids never breaks anything.
export const merchItems: MerchItem[] = [
  ph('shirt-kid-1', `${kid1} T-shirt (placeholder)`, [kid1], kidSizes),
  ph('shirt-kid-2', `${kid2} T-shirt (placeholder)`, [kid2], kidSizes),
  ph('pj-grandpa', `${GRANDPA} pajamas (placeholder)`, [GRANDPA], kidSizes),
  ph('pj-lamb', `${LAMB} pajamas (placeholder)`, [LAMB], kidSizes),
  ph('bottle-family', 'Eliora friends water bottle (placeholder)', [...CHARACTERS], ['12 oz']),
];

/** Add a new merch type by adding a collection + items. No code changes needed. */
export const merchCollections: Collection[] = [
  { id: 'shirts', title: 'Shirts', kind: 'merch', itemIds: ['shirt-kid-1', 'shirt-kid-2'] },
  { id: 'pajamas', title: 'Pajamas', kind: 'merch', itemIds: ['pj-grandpa', 'pj-lamb'] },
  { id: 'water-bottles', title: 'Water bottles', kind: 'merch', itemIds: ['bottle-family'] },
  { id: 'more', title: 'More coming soon', kind: 'merch', itemIds: [] },
];
