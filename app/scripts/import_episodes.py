#!/usr/bin/env python3
"""Import real Eliora story/song content from the repo into the app.

Reads (read-only):   ../episodes.json, ../episodes/<nn-slug>/{narration,lyrics}.txt,
                     ../ep<nn>/scenes/*.jpg and title_art.jpg
Writes:              src/content/generated/stories.json, songs.json, pictures.ts
                     assets/pictures/<slug>/*.jpg (downscaled copies)

Pictures: none are generated here. When story pictures are needed, Krea renders are preferred
over ChatGPT renders (MG, 2026-12-05).

Run from the app folder:  python3 scripts/import_episodes.py
Re-run any time new episodes land. Never edits the video/book pipelines.
"""
import json, re, shutil
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
REPO = APP.parent
OUT = APP / "src" / "content" / "generated"
PICS = APP / "assets" / "pictures"
COMING_SOON_PRICE = 1.99  # default from the brief; edit per item in overrides.ts

try:
    from PIL import Image
except ImportError:  # copy full-size if Pillow is missing
    Image = None


def yt(v):
    if not v:
        return None
    return v if v.startswith("http") else f"https://youtu.be/{v}"


def paragraphs(path):
    if not path.exists():
        return None
    return [p.strip() for p in path.read_text(encoding="utf-8").split("\n\n") if p.strip()]


GUIDE_LABELS = {
    "Summary": "summary", "Memory line": "memoryLine", "Question for ages 2-3": "questionsYoung",
    "Question for ages 4-8": "questionsOlder", "Prayer": "prayer", "Activity (5 minutes)": "activity",
    "Note for parents": "parentNote",
}


def parse_guide(path):
    """Parent guide (episodes/<slug>/guide.txt): labelled parts, sometimes several on one line."""
    if not path.exists():
        return None
    text = " ".join(path.read_text(encoding="utf-8").split())
    pattern = "(" + "|".join(re.escape(k) for k in GUIDE_LABELS) + "):"
    parts = re.split(pattern, text)
    out = {}
    for label, body in zip(parts[1::2], parts[2::2]):
        out[GUIDE_LABELS[label]] = body.strip()
    return out or None


def copy_pictures(slug, n):
    """Pictures come from ep<nn>/ (scenes + title art) or episodes/<slug>/title_art.jpg."""
    srcs = []
    epdir = REPO / f"ep{n:02d}"
    if (epdir / "title_art.jpg").exists():
        srcs.append(epdir / "title_art.jpg")
    if (epdir / "scenes").is_dir():
        srcs += sorted((epdir / "scenes").glob("*.jpg"))
    folder_art = REPO / "episodes" / slug / "title_art.jpg"
    if not srcs and folder_art.exists():
        srcs.append(folder_art)
    out = []
    if not srcs:
        return out
    dest = PICS / slug
    dest.mkdir(parents=True, exist_ok=True)
    for i, s in enumerate(srcs):
        d = dest / f"{i:02d}.jpg"
        if Image:
            im = Image.open(s).convert("RGB")
            im.thumbnail((1024, 1024))
            im.save(d, "JPEG", quality=78, optimize=True)
        else:
            shutil.copy(s, d)
        out.append(f"{slug}/{i:02d}.jpg")
    return out


def main():
    data = json.loads((REPO / "episodes.json").read_text(encoding="utf-8"))
    folders = {int(p.name[:2]): p for p in (REPO / "episodes").iterdir() if p.is_dir() and p.name[:2].isdigit()}
    stories, songs, pics = [], [], {}
    if PICS.exists():
        shutil.rmtree(PICS)
    for e in data["episodes"]:
        n = e["n"]
        folder = folders.get(n)
        slug = folder.name if folder else f"{n:02d}-todo"
        sid, gid = f"story-{slug}", f"song-{slug}"
        available = e.get("status") == "published"
        release = {"state": "available"} if available else {"state": "comingSoon", "price": COMING_SOON_PRICE}
        target = e.get("target_publish")
        if not available and isinstance(target, str) and target.strip():
            # e.g. "Dec 10", or "Holy Week (hold Private until then)" -> "Holy Week"
            release["releaseDate"] = target.split(" (")[0].strip()
        pictures = copy_pictures(slug, n)
        if pictures:
            pics[slug] = pictures
        stories.append({
            "id": sid, "n": n, "slug": slug, "title": e["story"], "passage": e.get("passage"),
            "memoryLine": e.get("memory_line"),
            "script": paragraphs(folder / "narration.txt") if folder else None,
            "pictureSetId": slug if pictures else None,
            "songIds": [gid],
            "guide": parse_guide(folder / "guide.txt") if folder else None,
            "youtubeUrl": yt(e.get("youtube") or e.get("story_id")),
            "season": e.get("season"),
            "release": release,
        })
        songs.append({
            "id": gid, "title": e.get("song") or f"TODO: song title for {e['story']}",
            "storyId": sid,
            "lyrics": paragraphs(folder / "lyrics.txt") if folder else None,
            "youtubeUrl": yt(e.get("youtube_song") or e.get("song_id")),
            "release": release,
        })
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "stories.json").write_text(json.dumps(stories, indent=1, ensure_ascii=False), encoding="utf-8")
    (OUT / "songs.json").write_text(json.dumps(songs, indent=1, ensure_ascii=False), encoding="utf-8")
    lines = ["// GENERATED by scripts/import_episodes.py. Do not edit by hand.",
             "// Values are asset keys (paths under app/assets); see src/content/assets.ts.",
             "export const pictureSets: Record<string, string[]> = {"]
    for slug, files in pics.items():
        reqs = ", ".join(f"'pictures/{f}'" for f in files)
        lines.append(f"  '{slug}': [{reqs}],")
    lines.append("};")
    # ep<nn>/cover.txt names the scene (e.g. "s20") that best shows the story; it becomes the
    # story's wide cover. Index 0 is the title art, so scene sNN is picture NN.
    lines.append("")
    lines.append("/** Picture index to use as each story's cover, from ep<nn>/cover.txt. */")
    lines.append("export const pictureCovers: Record<string, number> = {")
    for slug in pics:
        n = int(slug.split("-")[0])
        cov = REPO / f"ep{n:02d}" / "cover.txt"
        m = re.search(r"s(\d+)", cov.read_text()) if cov.exists() else None
        if m and int(m.group(1)) < len(pics[slug]):
            lines.append(f"  '{slug}': {int(m.group(1))},")
    lines.append("};\n")
    (OUT / "pictures.ts").write_text("\n".join(lines), encoding="utf-8")
    print(f"{len(stories)} stories, {len(songs)} songs, {len(pics)} picture sets")


if __name__ == "__main__":
    main()
