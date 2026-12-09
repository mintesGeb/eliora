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
