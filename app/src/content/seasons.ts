/**
 * Seasonal story sets. Data only: add a set here and it appears on Tonight during its window.
 * Stories join a set through their `season` tag in ../episodes.json.
 * `order` (optional) lists slugs in story order; any other tagged stories follow by episode number.
 * Windows are 'MM-DD' and may wrap the new year. Easter moves each year, so update its window yearly.
 */
export type SeasonalSet = {
  id: string;
  title: string;
  blurb: string;
  seasons: string[];
  from: string;
  to: string;
  order?: string[];
};

export const seasonalSets: SeasonalSet[] = [
  {
    id: 'advent-christmas',
    title: 'Advent & Christmas',
    blurb: 'The Christmas story, one night at a time, from Zechariah to the wise men.',
    seasons: ['advent', 'christmas'],
    from: '11-27',
    to: '01-06',
    order: [
      '31-zechariah-elizabeth-and-john',
      '25-an-angel-visits-mary',
      '32-josephs-dream',
      '23-birth-of-jesus',
      '27-shepherds-and-angels',
      '26-wise-men-follow-the-star',
      '30-gods-best-gift',
    ],
  },
  {
    id: 'thanksgiving',
    title: 'Thank You, God',
    blurb: 'Stories for a thankful heart.',
    seasons: ['thanksgiving'],
    from: '11-01',
    to: '11-30',
  },
  {
    id: 'holy-week-easter',
    title: 'Holy Week & Easter',
    blurb: 'From Palm Sunday to the empty tomb.',
    seasons: ['palm-sunday', 'easter'],
    from: '03-15', // TODO: set to Palm Sunday → Easter week each year
    to: '04-20',
    order: ['33-palm-sunday', '47-jesus-gives-his-life', '35-he-is-alive'],
  },
];

const mmdd = (d: Date) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function isInWindow(set: SeasonalSet, today = new Date()) {
  const t = mmdd(today);
  return set.from <= set.to ? t >= set.from && t <= set.to : t >= set.from || t <= set.to;
}
