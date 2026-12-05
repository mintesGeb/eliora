#!/usr/bin/env python3
"""Import the real Eliora print books (KDP PDFs) into the app as page images.

Source:  branch `print-books`, folder books/print-6.12x7.92/ (one cover + one interior PDF per book).
         Nothing is redrawn or regenerated: pages are only rendered to JPEG and resized.
Writes:  assets/books/<book-id>/cover.jpg            front cover (cropped from the wrap-around cover)
                                contents.jpg         interior page 1 ("This book belongs to" + contents)
                                s<N>-title.jpg       each story's title page (also the story's cover)
                                s<N>-p<K>.jpg        each picture spread (left + right page side by side)
                                s<N>-pray.jpg        "Sing and Pray Together" page, when the story has one
         src/content/generated/bookPages.ts           require() map for the app

Usage (from app/):
    python3 scripts/import_books.py                 # reads the PDFs from git branch origin/print-books
    python3 scripts/import_books.py <folder-of-pdfs>
Needs poppler (pdftoppm, pdftotext, pdfimages) and Pillow.
"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageStat

APP = Path(__file__).resolve().parent.parent
REPO = APP.parent
OUT = APP / "assets" / "books"
GEN = APP / "src" / "content" / "generated" / "bookPages.ts"  # run scripts/build_asset_map.py afterwards
BRANCH, FOLDER = "origin/print-books", "books/print-6.12x7.92"
DPI = 112            # page ~700 x 915 px
SPREAD_W = 1200      # spreads resized to this width
PAGE_Q, SPREAD_Q = 80, 74


def slug(s):
    return re.sub(r"(^-|-$)", "", re.sub(r"[^a-z0-9]+", "-", s.lower()))


def sh(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def pdfs_from_git(tmp):
    names = sh("git", "-C", str(REPO), "ls-tree", "-r", "--name-only", BRANCH, "--", FOLDER).splitlines()
    for n in names:
        data = subprocess.run(["git", "-C", str(REPO), "show", f"{BRANCH}:{n}"], check=True, capture_output=True).stdout
        (tmp / Path(n).name).write_bytes(data)
    return tmp


def page_text(pdf, p):
    return " ".join(sh("pdftotext", "-f", str(p), "-l", str(p), str(pdf), "-").split())


def pages_with_images(pdf):
    rows = sh("pdfimages", "-list", str(pdf)).splitlines()[2:]
    return {int(r.split()[0]) for r in rows if r.strip()}


def render(pdf, workdir):
    prefix = workdir / "pg"
    subprocess.run(["pdftoppm", "-r", str(DPI), "-jpeg", "-jpegopt", "quality=92", str(pdf), str(prefix)], check=True)
    files = sorted(workdir.glob("pg-*.jpg"), key=lambda f: int(f.stem.split("-")[1]))
    return {int(f.stem.split("-")[1]): f for f in files}


def is_blank(path):
    """Blank filler pages (plain white between stories) still carry an image; skip them."""
    g = Image.open(path).convert("L").resize((120, 160))
    return ImageStat.Stat(g).stddev[0] < 6


def save(img, path, q):
    img.convert("RGB").save(path, "JPEG", quality=q, optimize=True, progressive=True)


def main():
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    tmp = Path(tempfile.mkdtemp(prefix="eliora-books-"))
    folder = src or pdfs_from_git(tmp)
    if OUT.exists():
        shutil.rmtree(OUT)
    manifest = {}
    for interior in sorted(folder.glob("* - KDP interior *.pdf")):
        title = interior.name.split(" - KDP interior")[0]
        book_id = f"book-{slug(title)}"
        cover_pdf = next(folder.glob(f"{title} - KDP cover *.pdf"), None)
        out = OUT / book_id
        out.mkdir(parents=True, exist_ok=True)
        work = Path(tempfile.mkdtemp(dir=tmp))
        pages = render(interior, work)
        n = max(pages)
        with_img = pages_with_images(interior)
        texts = {p: page_text(interior, p) for p in range(1, n + 1)}
        starts = [p for p in range(1, n + 1) if re.match(r"STORY \d+\b", texts[p])]
        book = {"title": title, "cover": None, "contents": None, "stories": []}

        if cover_pdf:
            cw = Path(tempfile.mkdtemp(dir=tmp))
            subprocess.run(["pdftoppm", "-r", str(DPI), "-jpeg", "-jpegopt", "quality=92", str(cover_pdf), str(cw / "c")], check=True)
            wrap = Image.open(next(cw.glob("c*.jpg")))
            page_w = Image.open(pages[1]).width  # front cover is one page wide, on the right of the wrap
            save(wrap.crop((wrap.width - page_w, 0, wrap.width, wrap.height)), out / "cover.jpg", PAGE_Q)
            book["cover"] = "cover.jpg"
        save(Image.open(pages[1]), out / "contents.jpg", PAGE_Q)
        book["contents"] = "contents.jpg"

        for i, t in enumerate(starts):
            end = (starts[i + 1] - 1) if i + 1 < len(starts) else n
            m = re.match(r"STORY (\d+) (.+?) A story from the Bible", texts[t])
            story = {"n": int(m[1]) if m else i + 1, "title": m[2] if m else "", "titlePage": f"s{i+1}-title.jpg", "spreads": [], "pray": None}
            save(Image.open(pages[t]), out / story["titlePage"], PAGE_Q)
            body = [p for p in range(t + 1, end + 1) if p in with_img and not is_blank(pages[p])]
            pray = next((p for p in body if re.match(r"(Sing|Talk) and Pray Together", texts[p])), None)
            if pray:
                story["pray"] = f"s{i+1}-pray.jpg"
                save(Image.open(pages[pray]), out / story["pray"], PAGE_Q)
                body = [p for p in body if p != pray]
            k, j = 1, 0
            while j < len(body):
                p = body[j]
                pair = p % 2 == 0 and j + 1 < len(body) and body[j + 1] == p + 1
                if pair:
                    L, R = Image.open(pages[p]), Image.open(pages[p + 1])
                    spread = Image.new("RGB", (L.width + R.width, max(L.height, R.height)))
                    spread.paste(L, (0, 0)); spread.paste(R, (L.width, 0))
                    spread = spread.resize((SPREAD_W, round(spread.height * SPREAD_W / spread.width)), Image.LANCZOS)
                    j += 2
                else:
                    spread = Image.open(pages[p]); j += 1
                name = f"s{i+1}-p{k}.jpg"
                save(spread, out / name, SPREAD_Q)
                story["spreads"].append(name)
                k += 1
            book["stories"].append(story)
        manifest[book_id] = book
        print(f"{title}: {len(book['stories'])} stories, {sum(len(s['spreads']) for s in book['stories'])} spreads")

    # TypeScript map with static requires (React Native needs literal require paths).
    req = lambda b, f: f"'books/{b}/{f}'"  # asset keys; see src/content/assets.ts
    lines = ["// GENERATED by scripts/import_books.py from the KDP print PDFs. Do not edit by hand.",
             "export type BookStoryPages = { n: number; title: string; titlePage: string; spreads: string[]; pray: string | null };",
             "export type BookPages = { title: string; cover: string | null; contents: string; stories: BookStoryPages[] };",
             "export const bookPages: Record<string, BookPages> = {"]
    for b, d in manifest.items():
        lines.append(f"  '{b}': {{")
        lines.append(f"    title: {json.dumps(d['title'])},")
        lines.append(f"    cover: {req(b, d['cover']) if d['cover'] else 'null'},")
        lines.append(f"    contents: {req(b, d['contents'])},")
        lines.append("    stories: [")
        for s in d["stories"]:
            spreads = ", ".join(req(b, f) for f in s["spreads"])
            pray = req(b, s["pray"]) if s["pray"] else "null"
            lines.append(f"      {{ n: {s['n']}, title: {json.dumps(s['title'])}, titlePage: {req(b, s['titlePage'])}, spreads: [{spreads}], pray: {pray} }},")
        lines.append("    ],")
        lines.append("  },")
    lines.append("};\n")
    GEN.write_text("\n".join(lines), encoding="utf-8")
    shutil.rmtree(tmp, ignore_errors=True)
    size = sum(f.stat().st_size for f in OUT.rglob("*.jpg"))
    print(f"assets/books: {len(list(OUT.rglob('*.jpg')))} images, {size/1e6:.1f} MB")


if __name__ == "__main__":
    main()
