# Testing feedback log

MG's feedback from testing, logged as it comes in and built together in batches.
Each item: what he asked for, in his words where it matters, and the notes needed to build it.
Status: **logged** → **building** → **done**. Show him a preview before publishing.

---

## 1. Search everywhere, plus the menu on every page (logged 2026-12-08)

**Status:** done (2026-12-09). Search opens its own page. It matches names, passages, memory lines and song lyrics.

**Search**
- The app now has a lot of content, and every list page needs search.
- One **reusable search component**, used everywhere. It should look and behave the same on every page.
- **Where it sits:** an icon (magnifying glass) that **expands into a text box** when tapped. It's **pinned** and doesn't scroll away with the page.
  - MG first thought of the bottom right, just above the tab bar. Then he settled on the **top, right next to the menu (hamburger) button**. Build it at the top, next to the menu.
- **Pages that need it:**
  - Songs: no search there today.
  - Stories.
  - Books (packs).
  - Admin → **Pictures**: no search today. Stories & songs has its own search box; replace that with the shared component so both tabs match.
  - **App level:** search is one app-wide feature, not just a filter for each page. From any page, including Home, it searches *everything* (stories, songs, books). On a list page it can also narrow that page's list. MG: "it should be app level".
- **Open questions for MG** (ask when building):
  - On Home, should results show in place or open a results page?
  - What should search match: titles and Bible passages only, or also characters and song lyrics?

**Menu on every page**
- The menu button exists only on Home today. On Stories (and the other tabs) there's no way to reach Admin, Account or Kid mode.
- The **menu button must be on every tab page**, pinned like on Home, with the search button beside it.
- Make **one shared top bar** (menu + search) that every tab uses, instead of a separate copy per page.
- Kid mode: check what the menu should offer there. Most likely only the passcode exit, with no admin or account.

---

## 2. Gold strip on the selected tab (logged 2026-12-09)

**Status:** done (2026-12-09).
- A short gold strip on the tab bar's top edge, as wide as the selected tab, that slides to the new tab when tabs change. Same idea as the Rooted app's green one.

---

## 3. Song favorites and playlists (logged 2026-12-09)

**Status:** done (2026-12-09). Open question: should playlists show in Kid mode?

**What MG asked for**
- Songs get hard to find as the list grows. Each family needs its own place for them.
- **Favorites for songs:** a heart on every song, same as on stories. Favorites is always one of the playlists.
- **Ready-made playlists** for everyone, about 4. Examples: Christmas songs, Jesus stories, Old Testament.
- **Families' own playlists:** make a playlist, add a song to it ("Add to playlist"), and remove playlists, including the ready-made ones they don't want.

**Notes for building**
- What exists today:
  - `src/app/playlist.tsx` plays everything in a row (all songs, or stories with their songs). Extend that player so it plays any playlist.
  - Favorites are stories only (`library.tsx` → `favorites`). Add song favorites alongside.
- Proposed ready-made set, to confirm with MG:
  - Favorites (always there, can't be deleted).
  - Christmas & Advent.
  - Songs about Jesus.
  - Old Testament heroes.
  - Bedtime & calm (gentle songs). Could swap with another if he prefers.
- Removing a ready-made playlist only hides it for that family. Offer "Bring back ready-made playlists" in case they change their mind.
- Where the playlists live:
  - Saved on the phone first, then synced to the parent's account (Supabase, like Kid mode settings) so they follow the family to a new phone.
  - That needs one more SQL table. Show it to MG before he runs it.
- Songs page: playlists shown as a row of tiles at the top. Tap one to see its songs, then Play all.
- Admin, maybe later: let MG edit what's in the ready-made playlists from the app instead of in code.

---

## 4. Book pictures in the players (logged 2026-12-09)

**Status:** fallback done (2026-12-09).
- Stories without their own scene pictures now use the book pages' own pictures from the print PDFs, without the printed text, drifting slowly (pan and zoom).
- The soft pale wash on the text side and, on some pages, a faint blank "Let's talk" box are part of those pictures and stay.
- **Still wanted:** the original full Krea renders. When MG supplies them for a story, use them instead, and they stay still (no pan or zoom). The Krea connector can't reach his generation history.

---

## 5. Picture fixes: AI mistakes in Krea art (started 2026-12-09)

**Status:** collecting. MG reports them; when he says go, batch them.

**How to fix:** precise edit of only the faulty part (e.g. Ideogram 4.6 Precise via the Krea connector), not a re-render.
1. Start from the full-resolution picture in the print PDF.
2. Quote the cost with preflight and get MG's OK before spending any credits.
3. Send MG a before and after to approve.
4. Swap the approved picture into assets/covers, covers-full and clean.
5. Hand the fixed picture to the other agent to rebuild the print PDFs.

| # | Story | Where | Problem |
|---|---|---|---|
| 1 | Baby Moses | cover (book page 4 of the story, In the Beginning s4-p3) | Pharaoh's daughter has an extra leg folded back on the step. Removing it leaves her half-sitting, so her lower body needs re-posing (sitting on the step properly), not just a deletion. Free option for the app: use page 2 or 5 as the cover instead. The print book still needs the fix. |
| 2 | The Good Samaritan | cover (book page, cover pick 3) | The wounded man has an extra limb in the middle: an arm across his lap under the bandaged arm. Correct ones: his right arm, bandaged and held by the old man, and his left hand on his knee (my first mask was wrong). Mask v2 is in `picture-fixes-v2.jpg`, waiting for MG to confirm. |

Masks: `picture-fixes-v2.jpg` (v1 was wrong for the Samaritan). Use a masked edit only: nothing outside the mask may change.

---
