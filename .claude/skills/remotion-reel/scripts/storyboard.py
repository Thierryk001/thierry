#!/usr/bin/env python3
"""Build a storyboard page from a story JSON (references/storyboard.md has the fields).

    python3 storyboard.py out/<group>/<Video>/story.json                 # writes storyboard.html beside it
    python3 storyboard.py story.json -o page.html --theme brand/pages-theme.css
    python3 storyboard.py story.json --local                             # a full document, to open as a file

Without --local the page is a fragment for the Artifact tool (it adds the document skeleton).
Standard library only.
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(HERE, "..", "components", "storyboard.html")
FONT = re.compile(r'@import url\("(https://fonts\.googleapis\.com/[^"]+)"\);\s*')


def theme_blocks(paths):
    """Theme files become one <style> each; a Google Fonts @import becomes a <link> (it loads sooner, and artifacts allow it)."""
    links, styles = "", ""
    for p in paths:
        with open(p) as f:
            css = f.read()
        for url in FONT.findall(css):
            links += f'<link rel="stylesheet" href="{url}">\n'
        styles += "<style>\n" + FONT.sub("", css) + "</style>\n"
    return links, styles


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("story")
    ap.add_argument("-o", "--out")
    ap.add_argument("--theme", action="append", default=[])
    ap.add_argument("--local", action="store_true")
    a = ap.parse_args()
    with open(a.story) as f:
        story = json.load(f)
    beats = story.get("beats") or []
    for b in beats:
        for k in ("n", "title", "f0", "f1", "clip"):
            if k not in b:
                sys.exit(f"beat {b.get('n', '?')} is missing {k}")
        b["n"] = str(b["n"])
    if len({b["n"] for b in beats}) != len(beats):
        sys.exit("two beats share a number: review notes are keyed by it")
    if not beats:
        sys.exit("no beats in the story")
    with open(TEMPLATE) as f:
        page = f.read()
    links, styles = theme_blocks(a.theme)
    esc = lambda t: t.replace("&", "&amp;").replace("<", "&lt;")
    title = esc(story.get("page_title") or (story.get("video") or story.get("title") or "Video") + " Storyboard")
    page = page.replace("__TITLE__", title).replace("<!--FONTS-->", links.strip()).replace("<!--THEME-->", styles.strip())
    page = page.replace("__STORY__", json.dumps(story, ensure_ascii=False).replace("</", "<\\/"))
    if a.local:
        page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
                '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
                '<style>body{margin:0}[hidden]{display:none!important}</style>\n</head>\n<body>\n' + page + "</body>\n</html>\n")
    out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.story)), "storyboard.html")
    with open(out, "w") as f:
        f.write(page)
    print(f"wrote {out} ({os.path.getsize(out) / 1024:.0f} KB): {len(beats)} beats, round {story.get('round', 1)}, {'local file' if a.local else 'artifact page'}")


if __name__ == "__main__":
    main()
