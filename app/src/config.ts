/**
 * App configuration.
 *
 * ASSET_BASE_URL: where pictures, audio and book pages load from.
 *   The app loads them from Cloudflare R2 (bucket eliora-media) by asset key, e.g.
 *   https://pub-25956b5ff30d469bbd56004d9f7139a3.r2.dev/books/book-he-is-alive/cover.jpg
 *   The R2 address is the bucket's Public Development URL: fine for testing; switch to a custom
 *   domain (e.g. media.<your domain>) before the app store launch.
 *
 *   Builds made with EXPO_PUBLIC_ASSET_MODE=bundled use copies bundled inside the build instead.
 *   The claude.ai preview needs this (its pages can't load files from other sites); see
 *   scripts/build_web_preview.py.
 */
const R2_PUBLIC_URL = 'https://pub-25956b5ff30d469bbd56004d9f7139a3.r2.dev';

export const ASSET_BASE_URL: string | null = process.env.EXPO_PUBLIC_ASSET_MODE === 'bundled' ? null : R2_PUBLIC_URL;

/**
 * Parent accounts (Supabase project "eliora"). The publishable key is meant to ship inside the
 * app; what each signed-in parent may read or write is enforced by row-level security in the
 * database (see supabase/migrations). Never put a secret or service_role key in the app.
 */
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://wftodcpjbrcrnxntvfug.supabase.co';
export const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? 'sb_publishable_lenK1wy9qw8ZPLnC-zx0Uw_zo0FGaQu';

/**
 * Parents sign in before using the app. The claude.ai preview can't reach Supabase (its pages
 * can't contact other sites), so the preview build (bundled assets) runs with sign-in off.
 */
export const SIGN_IN_REQUIRED = process.env.EXPO_PUBLIC_ASSET_MODE !== 'bundled';

/**
 * While testing: parents may tap "Not now" on the sign-in screen and use the app without an
 * account (Kid mode settings then stay on the phone). Decide before launch whether to keep it.
 */
export const SIGN_IN_SKIPPABLE = true;
