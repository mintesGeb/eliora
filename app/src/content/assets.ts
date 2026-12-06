import { ASSET_BASE_URL } from '@/config';
import { bundled } from './generated/bundled';
import { localUri } from './offlineIndex';

/**
 * Files from one place. Every picture, audio file and book page is referred to by its asset key:
 * its path under app/assets/, e.g. 'books/book-he-is-alive/cover.jpg' or 'audio/48-the-mustard-seed/song.m4a'.
 * The same key is its path in the Cloudflare R2 bucket, so moving files online changes one setting.
 */
export type AssetKey = string;
export type Img = number | { uri: string };

export function asset(key?: AssetKey | null): Img | null {
  if (!key) return null;
  if (ASSET_BASE_URL) {
    const remote = `${ASSET_BASE_URL.replace(/\/$/, '')}/${key}`;
    // Read when the picture or audio is shown, so a story saved for offline after startup
    // uses its copy on the phone from then on.
    return { get uri() { return localUri(key) ?? remote; } };
  }
  return bundled[key] ?? null;
}

export const assetList = (keys: AssetKey[] | null | undefined): Img[] => (keys ?? []).map(asset).filter((x): x is Img => x != null);
