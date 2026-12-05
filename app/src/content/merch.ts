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

export const merchItems: MerchItem[] = [
  ph('shirt-nio', 'Nio T-shirt (placeholder)', ['Nio'], ['2T', '3T', '4T', '5T']),
  ph('shirt-ella', 'Ella T-shirt (placeholder)', ['Ella'], ['2T', '3T', '4T', '5T']),
  ph('pj-grandpa-sol', 'Grandpa Sol pajamas (placeholder)', ['Grandpa Sol'], ['2T', '3T', '4T', '5T']),
  ph('pj-pip', 'Pip pajamas (placeholder)', ['Pip'], ['2T', '3T', '4T', '5T']),
  ph('bottle-family', 'Eliora friends water bottle (placeholder)', ['Nio', 'Ella', 'Grandpa Sol', 'Pip'], ['12 oz']),
];

/** Add a new merch type by adding a collection + items. No code changes needed. */
export const merchCollections: Collection[] = [
  { id: 'shirts', title: 'Shirts', kind: 'merch', itemIds: ['shirt-nio', 'shirt-ella'] },
  { id: 'pajamas', title: 'Pajamas', kind: 'merch', itemIds: ['pj-grandpa-sol', 'pj-pip'] },
  { id: 'water-bottles', title: 'Water bottles', kind: 'merch', itemIds: ['bottle-family'] },
  { id: 'more', title: 'More coming soon', kind: 'merch', itemIds: [] },
];
