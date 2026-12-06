#!/usr/bin/env python3
"""Build a tap-through browser preview of the app as a folder of static files.

    cd app && python3 scripts/build_web_preview.py      ->  dist-web/

The preview is hosted from a folder whose address isn't the site root, and Expo Router
picks the screen from the address. So this script:
  1. runs `expo export --platform web` (one bundle),
  2. points every file reference at the folder the page is actually served from,
  3. resets the address to "/" before the app starts, so it opens on Tonight,
  4. converts audio to MP3 (plays in every browser; .m4a can't be reviewed for sharing).
Native app builds are unaffected.
"""
import re, shutil, subprocess, sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
OUT = APP / "dist-web"
BASE = "window.__ELIORA_BASE__"

HEAD_SCRIPT = """<script>
  // Folder this preview is served from, so pictures, audio and code load from beside the page.
  window.__ELIORA_BASE__ = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
</script>"""

# Replaces Expo's <script src> tag: load the bundle from the real folder, THEN reset the
# address to "/" so the router opens on the Tonight screen.
LOADER = """<script>
  (function () {
    var s = document.createElement('script');
    s.src = window.__ELIORA_BASE__ + '%s';
    try { history.replaceState(null, '', '/'); } catch (e) {}
    document.body.appendChild(s);
  })();
</script>"""


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    # The claude.ai preview can't load files from other sites, so bundle every asset for it,
    # then put the app's normal (remote, light) asset map back.
    subprocess.run([sys.executable, str(APP / "scripts" / "build_asset_map.py")], check=True)
    try:
        subprocess.run(["npx", "expo", "export", "--platform", "web", "--output-dir", str(OUT), "--clear"],
                       cwd=APP, check=True, env={**__import__("os").environ, "CI": "1", "EXPO_PUBLIC_ASSET_MODE": "bundled"})
    finally:
        subprocess.run([sys.executable, str(APP / "scripts" / "build_asset_map.py"), "--remote"], check=True)

    # Audio: m4a -> mp3, same name otherwise.
    renamed = {}
    for f in OUT.rglob("*.m4a"):
        mp3 = f.with_suffix(".mp3")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-c:a", "libmp3lame", "-b:a", "128k", str(mp3)], check=True)
        f.unlink()
        renamed[f.name] = mp3.name

    # Hosting reserves names starting with "_": move _expo/ to expo/.
    (OUT / "_expo").rename(OUT / "expo")
    (OUT / "metadata.json").unlink(missing_ok=True)

    # JS: "/assets/..." and "/_expo/..." string literals -> base folder + relative path.
    for js in OUT.rglob("*.js"):
        s = js.read_text(encoding="utf-8")
        for old, new in renamed.items():
            s = s.replace(old, new)
        s, n = re.subn(r'(?<=[=:(,\[])"/(assets|_expo)/', lambda m: f'{BASE}+"{m[1].lstrip("_")}/', s)
        left = len(re.findall(r'"/assets/', s))
        if left:
            sys.exit(f"{js.name}: {left} asset paths in an unexpected form; preview would miss files")
        js.write_text(s, encoding="utf-8")
        print(f"{js.relative_to(OUT)}: {n} paths rewritten")

    # HTML: load scripts relative to the page, and run the address fix first.
    html = OUT / "index.html"
    s = html.read_text(encoding="utf-8")
    tags = re.findall(r'<script src="/_expo/([^"]+)" defer></script>', s)
    if len(tags) != 1:
        sys.exit(f"expected one bundle script tag, found {len(tags)}")
    s = s.replace(f'<script src="/_expo/{tags[0]}" defer></script>', LOADER % ("expo/" + tags[0]))
    s = s.replace("<head>", "<head>\n" + HEAD_SCRIPT, 1)
    html.write_text(s, encoding="utf-8")

    # Book page images: give them short numbered names (bk/<n>.jpg) so the ~360 files are easy to
    # publish in batches; rewrite the bundle's references to match.
    book_dir = OUT / "assets" / "assets" / "books"
    if book_dir.exists():
        files = sorted(book_dir.rglob("*.jpg"))
        (OUT / "bk").mkdir(exist_ok=True)
        mapping = {}
        for n, f in enumerate(files):
            new = f"bk/{n}.jpg"
            mapping[str(f.relative_to(OUT))] = new
            f.rename(OUT / new)
        shutil.rmtree(book_dir)
        for js in OUT.rglob("*.js"):
            t = js.read_text(encoding="utf-8")
            for old, new in mapping.items():
                t = t.replace(f'"{old}"', f'"{new}"')
            js.write_text(t, encoding="utf-8")
        left = sum(js.read_text(encoding="utf-8").count("assets/assets/books/") for js in OUT.rglob("*.js"))
        if left:
            sys.exit(f"{left} book image references were not rewritten")
        print(f"book images: {len(files)} renamed to bk/0..{len(files) - 1}")

    # Fonts: keep only what the app uses (Ionicons + Nunito 400/600/700/800/900). The others are
    # bundled by their packages but never loaded, and the hosting limit is 64 MB.
    keep = re.compile(r"(Ionicons|Nunito_(400Regular|600SemiBold|700Bold|800ExtraBold|900Black))\.[0-9a-f]+\.ttf$")
    for f in OUT.rglob("*.ttf"):
        if not keep.search(f.name):
            f.unlink()

    # Images this app never shows (router error/debug screens, header search icons, old placeholder
    # art). The hosted preview holds at most 512 files, so leave them out. Keep the header back icon.
    for f in list((OUT / "assets").rglob("*")):
        rel = str(f.relative_to(OUT))
        if f.is_file() and (rel.startswith("assets/node_modules/expo-router/") and "back-icon" not in rel or rel.startswith("assets/assets/brand/")):
            f.unlink()

    files = [p for p in OUT.rglob("*") if p.is_file()]
    if len(files) > 512:
        print(f"WARNING: {len(files)} files; the hosted preview holds at most 512")
    size = sum(p.stat().st_size for p in files)
    print(f"dist-web: {len(files)} files, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
