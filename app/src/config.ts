/**
 * App configuration.
 *
 * ASSET_BASE_URL: where pictures, audio and book pages are loaded from.
 *   null  → use the copies bundled inside the app (today).
 *   'https://media.eliora.app' (example) → load every file from Cloudflare R2 by its asset key,
 *   e.g. https://media.eliora.app/books/book-he-is-alive/cover.jpg. Then build the app with
 *   `python3 scripts/build_asset_map.py --remote` so the files are no longer bundled.
 */
export const ASSET_BASE_URL: string | null = null;
