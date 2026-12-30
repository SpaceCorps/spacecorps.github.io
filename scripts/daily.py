#!/usr/bin/env python3
"""SpaceCorps blog, one post a day: pick the next topic, build its card image from the repository's real metadata, write a DRAFT.

    python3 scripts/daily.py prepare [--topic ID] [--date YYYY-MM-DD]
    python3 scripts/daily.py publish
    python3 scripts/daily.py --list
Needs Pillow (~/build/mobile/.venv-marketing), gh (logged in) and node. Commits and pushes nothing.
"""
import argparse, datetime, json, re, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
D = ROOT / "daily"
POSTS = ROOT / "content" / "daily"
MEDIA = ROOT / "public" / "blog" / "media"


def state():
    p = D / "state.json"
    return json.loads(p.read_text()) if p.exists() else {"used": {}}


def font(size, bold=False):
    for f in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Helvetica.ttc"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def wrap(draw, text, f, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur]


def card(path, meta):
    im = Image.new("RGB", (1200, 630), (10, 13, 16))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 1200, 8], fill=(63, 185, 120))
    d.text((70, 70), "SPACECORPS  /  " + meta["tag"].upper(), font=font(26, True), fill=(63, 185, 120))
    d.text((70, 140), meta["name"], font=font(84, True), fill=(240, 243, 246))
    y = 260
    for line in wrap(d, meta["description"], font(38), 1060)[:4]:
        d.text((70, y), line, font=font(38), fill=(160, 170, 180)); y += 54
    d.text((70, 540), " · ".join(x for x in (meta["language"], meta["license"], "github.com/SpaceCorps/" + meta["repo"]) if x), font=font(28), fill=(120, 130, 140))
    im.save(path, quality=88, method=6)


def prepare(a):
    topics = json.loads((D / "topics.json").read_text())["topics"]
    st = state()
    if a.topic:
        t = next((x for x in topics if x["id"] == a.topic), None)
    else:
        fresh = [x for x in topics if x["id"] not in st["used"]]
        if not fresh and not a.repeat:
            sys.exit("every topic has a post: add new topics to daily/topics.json (or pass --repeat)")
        t = (fresh or sorted(topics, key=lambda x: st["used"].get(x["id"], "")))[0]
    if not t:
        sys.exit("unknown topic")
    r = json.loads(subprocess.run(["gh", "api", f"repos/SpaceCorps/{t['repo']}"], capture_output=True, text=True, check=True).stdout)
    meta = {"name": r["name"], "description": t.get("card") or r.get("description") or t["angle"], "language": r.get("language") or "", "license": (r.get("license") or {}).get("spdx_id") or "", "repo": t["repo"], "tag": t["tag"]}
    name = f"{a.date}-{t['id']}"
    (D / "drafts").mkdir(exist_ok=True)
    card(D / "drafts" / f"{name}.webp", meta)
    alt_card = f"A card for {meta['name']}: {meta['description']}"
    (D / "drafts" / f"{name}.md").write_text(
        "---\nstatus: draft\n"
        f"title: {meta['name']}\ndescription: \ndate: {a.date}\nslug: {t['id']}\ntag: {t['tag']}\nkeywords: \n"
        f"preview: {'terminal' if t['tag'] == 'CLI' else 'stack'} {meta['name']}\n"
        f"image: {name}.webp\nimage_width: 1200\nimage_height: 630\nalt: {alt_card[:200]}\nrepo: {t['repo']}\n---\n\n"
        f"<!-- DRAFT: write the post (see daily/README.md). Angle: {t['angle']}. Facts only from the repository's README/docs. -->\n")
    st["used"][t["id"]] = a.date
    (D / "state.json").write_text(json.dumps(st, indent=1, sort_keys=True) + "\n")
    print("draft:", (D / "drafts" / f"{name}.md").relative_to(ROOT))


def publish(a):
    n = 0
    for p in sorted((D / "drafts").glob("*.md")):
        t = p.read_text()
        if not re.search(r"^status: published$", t, re.M):
            continue
        for k in ("title", "description", "keywords", "alt"):
            if not re.search(rf"^{k}: .+", t, re.M):
                sys.exit(f"{p.name}: front matter {k} is empty")
        n_links = len(re.findall(r"\]\((?:https?://|/)", t))
        if n_links < 10:
            sys.exit(f"{p.name}: {n_links} links; an article needs at least 10 (the repository and its docs, other posts, outside references)")
        if len(re.search(r"^description: (.*)$", t, re.M).group(1)) > 170 or "DRAFT:" in t:
            sys.exit(f"{p.name}: description over 170 characters, or the draft marker is still there")
        MEDIA.mkdir(parents=True, exist_ok=True); POSTS.mkdir(parents=True, exist_ok=True)
        shutil.copy(p.with_suffix(".webp"), MEDIA / p.with_suffix(".webp").name)
        (POSTS / p.name).write_text(re.sub(r"^(status|repo): .*\n", "", t, flags=re.M))
        p.unlink(); p.with_suffix(".webp").unlink()
        print("published", p.name); n += 1
    if n:
        subprocess.run(["node", "scripts/gen.mjs"], cwd=ROOT, check=True)
    else:
        print("nothing to publish")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", nargs="?", choices=["prepare", "publish"])
    ap.add_argument("--topic"); ap.add_argument("--date", default=datetime.date.today().isoformat()); ap.add_argument("--list", action="store_true"); ap.add_argument("--repeat", action="store_true")
    a = ap.parse_args()
    if a.list:
        for t in json.loads((D / "topics.json").read_text())["topics"]:
            print(f"{t['id']:24} last {state()['used'].get(t['id'], 'never')}")
    elif a.cmd == "prepare": prepare(a)
    elif a.cmd == "publish": publish(a)
    else: ap.print_help()
