import type { Release } from './types';

/**
 * Release settings made by admins in the app (Supabase table content_status), applied on top of
 * the release states in the content files. Filled by the admin store (src/state/admin.tsx) at
 * startup and kept fresh; kept free of React so the content modules can read it.
 */
const remote = new Map<string, Release>();
let seeAll = false;

export type StatusRow = { item_id: string; state: 'available' | 'comingSoon'; release_date: string | null };
export const itemKey = (kind: 'story' | 'song', slug: string) => `${kind}:${slug}`;

export function setRemoteStatus(rows: StatusRow[]) {
  remote.clear();
  for (const r of rows) remote.set(r.item_id, r.state === 'available' ? { state: 'available' } : { state: 'comingSoon', ...(r.release_date ? { releaseDate: r.release_date } : {}) });
}
export const remoteRelease = (key: string) => remote.get(key);

/** Admin "See everything": unlocks all stories and songs on this phone only. */
export const setSeeAll = (on: boolean) => { seeAll = on; };
export const seeAllOn = () => seeAll;
