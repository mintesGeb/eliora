# Eliora Storybook (v0 scaffold)

The storytelling-first Eliora app: a nightly Bible story, its song and its still pictures.
This is separate from Rooted. It lives in `/app` because a new `mintesGeb/eliora-storybook` repo
couldn't be created from the build session; it's self-contained, so it can be moved there as-is.

## Run it
```bash
cd app
npm install
npx expo install --fix     # align native module versions with the installed Expo SDK
npx expo start             # scan the QR code with Expo Go, or press i / a
```
Browser preview (no install): a hosted copy is published as a private claude.ai page.
Rebuild it after changes with `python3 scripts/build_web_preview.py` (writes `dist-web/`), then republish that folder.
Locally you can also run `npx expo start --web`. Lock-screen controls and background audio only work in the native app.
Background audio and lock-screen controls need a dev build (`npx expo run:ios` / `run:android`), not Expo Go.

## Content
Everything is data in `src/content/`:
- `generated/stories.json`, `songs.json`, `pictures.ts`: produced by `npm run import-content`
  from `../episodes.json`, `../episodes/<slug>/{narration,lyrics}.txt` and `../ep<nn>/` pictures. Re-run when episodes are added.
- `overrides.ts`: narration and song audio, PDF links, per-item release overrides.
- `books.ts`: 12 books in 4 packs with their 4 stories each, print format and buy slots.
- `merch.ts`: shop collections and items (placeholder).
- `characters.ts`: the only place character names live. Main characters: Zara, Eli, Grandpa Sol, Pip. Nio and Ella are side characters only.
- `types.ts`: Story, Song, Book, Pack, MerchItem, generic Collection, Release (available / comingSoon + price + date).

Release rule used by the importer: `published` episodes are **available**; all others are
**Coming soon · $1.99** until published.

## Files from one place (Cloudflare-ready)
Every picture, audio file and book page is referred to by an **asset key**: its path under `app/assets/`
(e.g. `books/book-he-is-alive/cover.jpg`). `src/content/assets.ts` resolves keys:
- The app loads them from Cloudflare R2 (bucket `eliora-media`, address in `src/config.ts`) and bundles
  none of them (`generated/bundled.ts` is empty, made with `scripts/build_asset_map.py --remote`).
  App download: about 9 MB.
- Builds made with `EXPO_PUBLIC_ASSET_MODE=bundled` carry their own copies instead; the claude.ai
  preview uses this because its pages can't load files from other sites.
- Before launch, switch the R2 address from the r2.dev development URL to a custom domain.
After adding files to `assets/`, run `python3 scripts/build_asset_map.py --remote` and push; the workflow uploads them.
`.github/workflows/eliora-app-assets.yml` uploads `assets/{audio,pictures,books}` to R2 on push once the
R2 secrets are set in GitHub (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET).

## Rules baked in
- Still pictures plus audio only. No video, no animation; gentle fade between pictures.
- No backend, accounts, payments, ads, analytics or tracking. Prices and links are display data.
- Every outside link (buy, YouTube) goes through the "Ask a grown-up" check (`src/ui/ParentCheck.tsx`).
- Shared-story record is local only, with no streaks or timers.
