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
To preview in a browser on your computer: `npx expo start --web` (pictures, scripts and audio work; lock-screen controls don't).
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

## Rules baked in
- Still pictures plus audio only. No video, no animation; gentle fade between pictures.
- No backend, accounts, payments, ads, analytics or tracking. Prices and links are display data.
- Every outside link (buy, YouTube) goes through the "Ask a grown-up" check (`src/ui/ParentCheck.tsx`).
- Shared-story record is local only, with no streaks or timers.
