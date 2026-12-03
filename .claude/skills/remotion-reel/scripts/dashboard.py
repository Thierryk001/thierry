#!/usr/bin/env python3
"""The edit dashboard: how many videos were edited, the hours and the money that saved,
and where every video sits in the pipeline.

    python3 <skill>/scripts/dashboard.py                      rebuild dashboard/index.html
    python3 <skill>/scripts/dashboard.py set "<title>" k=v..  add or update one video, then rebuild
    python3 <skill>/scripts/dashboard.py scan                 list renders in out/ that are not logged (changes nothing)

Run it from the project root (or pass --root). It reads and writes only inside dashboard/:

    dashboard/log.json        one entry per video (the log; Claude keeps it, see references/dashboard.md)
    dashboard/settings.json   the assumptions (rates, hours) and the page settings; made on the first run
    dashboard/thumbs/         one small frame per video (a cache; the page carries its own copies)
    dashboard/index.html      the page, built from components/dashboard.html: one self-contained file,
                              so it opens anywhere (a browser, the app's preview, a phone) and can be sent as it is

Standard library only. ffprobe and ffmpeg (already needed by the skill) read lengths and
grab the thumbnails. A render in out/ that nobody logged is added with estimates and marked
as estimated, so the page stays complete even when a step was skipped.

The sums, per video (mirrored in the page's script, which is what the viewer sees):
    full edit       cost = full_edit + beats * motion_beat + extra versions * extra_version
                    hours by hand = minutes * edit_per_finished_minute + beats * motion_beat + extra versions * extra_version
    captions only   cost = captions_only (+ versions);  hours = minutes * captions_per_finished_minute
    motion only     cost = beats * motion_beat (+ versions);  hours = beats * motion_beat
    hours saved     = hours by hand - the creator's own time (a third of it for the two small scopes)
    money saved     = the sum of the costs - the AI plan for every month from the first video to the last
"""
import argparse, base64, datetime, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(HERE, "..", "components", "dashboard.html")
STATUSES = ["footage", "cut", "storyboard", "rendered", "posted", "skip"]
DONE = ("rendered", "posted")
SCOPES = ["full", "captions", "motion"]
VIDEO_EXT = (".mp4", ".mov", ".m4v", ".webm")
SKIP_DIRS = {"storyboard-clips", "clips", "review", "style-samples", "check", "thumbs"}
NUM = {"seconds": float, "beats": int, "versions": int}

DEFAULTS = {
    "page": {
        "title": "Edit dashboard",
        "currency": "$",
        "theme": [],          # css files inlined after the page's own, in order (paths from the project root)
        "skip_groups": [],    # folders directly inside out/ that hold no videos (samples, planning)
        "post_after_days": 3, # a rendered video shows as posted this many days after its render (hold=1 keeps it back)
    },
    # what a freelance editor charges, from published 2026 ranges (see "sources"). Motion graphics are
    # priced apart from the edit, so the edit takes the price of a basic one, not of one with graphics in it.
    "rates": {
        "full_edit": 100,         # one short-form edit: cut, captions, music, sound
        "motion_beat": 85,        # one custom motion graphic (midpoint of the $20 to $150 starting prices)
        "extra_version": 40,      # a second hook or a clean copy of the same edit
        "captions_only": 40,      # captions on a video that is already cut
        "ai_plan_per_month": 100, # what the AI subscription costs; taken off the money saved
    },
    # how long the same work takes by hand
    "hours": {
        "edit_per_finished_minute": 2.5,
        "motion_beat": 0.5,
        "extra_version": 0.25,
        "captions_per_finished_minute": 0.5,
        "own_minutes_per_video": 45,   # the creator's own time with the AI editor: brief, review, notes
    },
    # read on 2026-11-25; both pages are a design agency's own guides, so treat them as rough benchmarks
    "sources": [
        {"what": "A short social edit costs about $50 to $250 from a freelancer: simple cuts with captions at the low end, motion graphics and sound design at the high end. A basic jump-cut edit is about $100 (ManyPixels, November 2026)",
         "url": "https://www.manypixels.co/blog/get-a-designer/video-editing-rates"},
        {"what": "Short motion assets start at $20 to $150 each on freelance marketplaces, and custom work costs two to four times the starting price (ManyPixels, November 2026)",
         "url": "https://www.manypixels.co/blog/motion-design/cost"},
        {"what": "The same editing guide's cost model assumes 2 hours of editing per short; 2.5 hours a finished minute gives about that for a 50 second video",
         "url": "https://www.manypixels.co/blog/get-a-designer/video-editing-rates"},
        {"what": "The half hour per motion graphic, the extra-version figures, the captions-only figures and your own time per video are estimates, not published rates. Change them to match your own experience."},
    ],
}


def merged(base, over):
    out = dict(base)
    for k, v in (over or {}).items():
        out[k] = merged(base[k], v) if isinstance(v, dict) and isinstance(base.get(k), dict) else v
    return out


def load(path, default):
    if not os.path.exists(path):
        return default
    with open(path) as f:
        return json.load(f)


def save(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
        f.write("\n")


def slug(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "video"


def probe(path):
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                           capture_output=True, text=True, timeout=60)
        return round(float(r.stdout.strip()), 1)
    except Exception:
        return None


def grab_thumb(src, dst, seconds):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    at = max(0.0, (seconds or probe(src) or 3) * 0.35)
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{at:.2f}", "-i", src, "-frames:v", "1",
                        "-vf", "scale=120:-2", "-q:v", "5", dst], capture_output=True, text=True, timeout=120)
    return r.returncode == 0 and os.path.exists(dst)


def is_under(path, folder):
    path, folder = os.path.normpath(path), os.path.normpath(folder)
    return path == folder or path.startswith(folder + os.sep)


def unlogged(root, videos, skip_groups):
    """Renders in out/ that no log entry covers, grouped by the folder they sit in."""
    out_dir = os.path.join(root, "out")
    files = {os.path.normpath(v["file"]) for v in videos if v.get("file")}
    # a logged video covers its whole folder (its other versions, check clips, storyboard); a file loose in out/ covers only itself
    folders = [v.get("folder") or os.path.dirname(v["file"]) for v in videos if v.get("folder") or v.get("file")]
    folders = [f for f in folders if os.path.normpath(f) != "out"]
    found = {}
    for dp, dn, fn in os.walk(out_dir):
        dn[:] = sorted(d for d in dn if d not in SKIP_DIRS and not d.startswith("."))
        rel = os.path.relpath(dp, root)
        parts = os.path.relpath(dp, out_dir).split(os.sep)
        if parts[0] in skip_groups:
            dn[:] = []
            continue
        for f in sorted(fn):
            if f.startswith(".") or not f.lower().endswith(VIDEO_EXT):
                continue
            p = os.path.join(rel, f)
            if os.path.normpath(p) in files or any(is_under(rel, fo) for fo in folders):
                continue
            flat = rel == "out"
            key = p if flat else rel
            found.setdefault(key, {"flat": flat, "files": []})["files"].append(p)
    return found


def estimate(root, key, info):
    """A log entry for a render nobody logged: everything it can't measure is marked as estimated."""
    probed = [(probe(os.path.join(root, p)) or 0, os.path.getmtime(os.path.join(root, p)), p) for p in info["files"]]
    longest = max(d for d, _, _ in probed)
    real = [x for x in probed if x[0] >= 0.6 * longest]                  # check clips and short pieces are not versions
    secs, mtime, main = max(real, key=lambda x: (x[1], x[0]))            # the newest full-length file is the deliverable
    folder = None if info["flat"] else key
    parts = os.path.relpath(os.path.join(root, key), os.path.join(root, "out")).split(os.sep)
    title = os.path.splitext(parts[-1])[0] if info["flat"] else parts[-1]
    group = parts[0] if len(parts) > 1 else ""
    beats, est = None, ["versions"]
    if folder:
        clips = os.path.join(root, folder, "storyboard-clips")
        if os.path.isdir(clips):
            beats = len([f for f in os.listdir(clips) if f.lower().endswith(".mp4")]) or None
        if beats is None and os.path.exists(os.path.join(root, folder, "storyboard.html")):
            with open(os.path.join(root, folder, "storyboard.html"), errors="ignore") as f:
                page = re.sub(r"<script\b.*?</script>", "", f.read(), flags=re.S)   # the review kit's script holds a beat template
                beats = len(re.findall(r"<article\b", page)) or None
                est = est + ["beats"] if beats else est                              # close, but a page can hold a beat that has no clip
    if beats is None:
        beats, est = max(1, round(secs / 8)), est + ["beats"]            # about one motion graphic every 8 s
    v = {"id": slug(title), "title": title, "group": group, "status": "rendered",
         "date": datetime.date.fromtimestamp(mtime).isoformat(), "seconds": secs, "scope": "full",
         "beats": beats, "versions": len(real), "file": main, "est": est}
    if folder:
        v["folder"] = folder
    return v


def costs(v, s):
    """Editor cost and hours for one video. Keep in step with calc() in components/dashboard.html."""
    r, h = s["rates"], s["hours"]
    minutes, beats = (v.get("seconds") or 0) / 60, v.get("beats") or 0
    extra = max(0, (v.get("versions") or 1) - 1)
    own = h["own_minutes_per_video"] / 60
    scope = v.get("scope", "full")
    if scope == "motion":
        cost, hours, own = beats * r["motion_beat"], beats * h["motion_beat"], own / 3
    elif scope == "captions":
        cost, hours, own = r["captions_only"], minutes * h["captions_per_finished_minute"], own / 3
    else:
        cost = r["full_edit"] + beats * r["motion_beat"]
        hours = minutes * h["edit_per_finished_minute"] + beats * h["motion_beat"]
    cost += extra * r["extra_version"]
    hours += extra * h["extra_version"]
    return cost, max(0.0, hours - own)


def summary(videos, s):
    done = [v for v in videos if v.get("status") in DONE]
    cost = hours = 0.0
    for v in done:
        c, h = costs(v, s)
        cost, hours = cost + c, hours + h
    months = sorted({v["date"][:7] for v in done if v.get("date")})
    span = 0
    if months:
        (y0, m0), (y1, m1) = [tuple(map(int, m.split("-"))) for m in (months[0], months[-1])]
        span = (y1 - y0) * 12 + (m1 - m0) + 1
    plan = span * s["rates"]["ai_plan_per_month"]
    return {"videos": len(done), "renders": sum(v.get("versions") or 1 for v in done), "hours": hours,
            "cost": cost, "plan": plan, "saved": cost - plan, "months": span}


def set_video(videos, title, pairs, root):
    key = slug(title)
    v = next((x for x in videos if x["id"] == key or x["title"].lower() == title.lower()), None)
    new = v is None
    was_done = (not new) and v.get("status") in DONE
    keys = {p.split("=", 1)[0] for p in pairs}
    if new:
        v = {"id": key, "title": title, "group": "", "status": "footage",
             "date": datetime.date.today().isoformat(), "scope": "full", "beats": 0, "versions": 1}
        videos.append(v)
    for pair in pairs:
        if "=" not in pair:
            sys.exit(f"expected key=value, got: {pair}")
        k, val = pair.split("=", 1)
        if k == "status" and val not in STATUSES:
            sys.exit(f"status is one of: {', '.join(STATUSES)}")
        if k == "scope" and val not in SCOPES:
            sys.exit(f"scope is one of: {', '.join(SCOPES)}")
        if k == "est":
            v["est"] = [e for e in val.split(",") if e]
        elif val == "" and k in v:
            del v[k]
        else:
            v[k] = NUM[k](float(val)) if k in NUM else val
        if k != "est" and k in v.get("est", []):          # a value set by hand is no longer an estimate
            v["est"] = [e for e in v["est"] if e != k]
    if "file" in keys and "seconds" not in keys and v.get("file"):       # a render was named: read its length off the file
        secs = probe(os.path.join(root, v["file"]))
        if secs:
            v["seconds"] = secs
            v["est"] = [e for e in v.get("est", []) if e != "seconds"]
    if v.get("status") in DONE and not was_done and "date" not in keys:  # the date on a finished video is the day it was rendered
        v["date"] = datetime.date.today().isoformat()
    if not v.get("est"):
        v.pop("est", None)
    return v, new


def build(root, do_scan):
    dash = os.path.join(root, "dashboard")
    settings_path, log_path = os.path.join(dash, "settings.json"), os.path.join(dash, "log.json")
    stored = load(settings_path, None)
    settings = merged(DEFAULTS, stored)
    if stored != settings:
        save(settings_path, settings)                    # first run, or a new setting: write the defaults out so they can be edited
    log = load(log_path, {"videos": []})
    videos, changed = log["videos"], False

    if do_scan:
        for key, info in sorted(unlogged(root, videos, settings["page"]["skip_groups"]).items()):
            v = estimate(root, key, info)
            while any(x["id"] == v["id"] for x in videos):
                v["id"] += "-2"
            videos.append(v)
            changed = True
            print(f"added (estimated): {v['title']}  {v['seconds']} s, {v['beats']} beats, {v['versions']} version(s)")

    made = 0
    for v in videos:
        src = next((p for p in (v.get("file"), v.get("thumb_src")) if p and os.path.exists(os.path.join(root, p))), None)
        if v.get("seconds") is None and src and src == v.get("file"):
            v["seconds"], changed = probe(os.path.join(root, src)), True
        if v.get("status") == "skip" or not src:
            continue
        dst = os.path.join(dash, "thumbs", v["id"] + ".jpg")
        fresh = os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(os.path.join(root, src))
        if fresh or grab_thumb(os.path.join(root, src), dst, v.get("seconds") if src == v.get("file") else None):
            made += 0 if fresh else 1
    if changed or not os.path.exists(log_path):
        save(log_path, log)

    shown = []
    for v in videos:
        if v.get("status") == "skip":
            continue
        row = {k: v[k] for k in ("id", "title", "group", "status", "date", "seconds", "scope", "beats", "versions", "est", "note", "hold") if k in v}
        t = os.path.join(dash, "thumbs", v["id"] + ".jpg")
        if os.path.exists(t):
            with open(t, "rb") as f:
                row["thumb"] = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode()
        shown.append(row)

    theme = ""
    font = re.compile(r'@import url\("(https://fonts\.googleapis\.com/[^"]+)"\);\s*')
    for p in settings["page"]["theme"]:
        with open(os.path.join(root, p)) as f:
            css = f.read()
        for url in font.findall(css):     # a font import cannot sit mid-page: it becomes a link
            theme += f'<link rel="stylesheet" href="{url}">\n'
        theme += f"<style>\n{font.sub('', css)}\n</style>\n"
    data = {"built": datetime.date.today().isoformat(), "videos": shown,
            "settings": {k: settings[k] for k in ("page", "rates", "hours", "sources")}}
    with open(TEMPLATE) as f:
        page = f.read()
    title = settings["page"]["title"].replace("&", "&amp;").replace("<", "&lt;")
    page = page.replace("<!--THEME-->", theme).replace("__TITLE__", title)
    page = page.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
    out = os.path.join(dash, "index.html")
    with open(out, "w") as f:
        f.write(page)

    t = summary(videos, settings)
    cur = settings["page"]["currency"]
    today, after = datetime.date.today(), settings["page"].get("post_after_days", 3)
    def shown_as(v):                      # keep in step with isPosted() in components/dashboard.html
        st = v.get("status")
        if st == "rendered" and not v.get("hold") and v.get("date"):
            if (today - datetime.date.fromisoformat(v["date"][:10])).days >= after:
                return "posted"
            return "just finished"
        return {"rendered": "held back", "footage": "in progress", "cut": "in progress", "storyboard": "in progress"}.get(st, st)
    stages = {}
    for v in videos:
        if v.get("status") != "skip":
            stages[shown_as(v)] = stages.get(shown_as(v), 0) + 1
    print(f"{t['videos']} video{'' if t['videos'] == 1 else 's'} edited ({t['renders']} render{'' if t['renders'] == 1 else 's'} with versions), {t['hours']:.0f} h saved, "
          f"{cur}{t['saved']:,.0f} saved ({cur}{t['cost']:,.0f} of editing, less {cur}{t['plan']:,.0f} for {t['months']} month{'' if t['months'] == 1 else 's'} of the AI plan)")
    print("edits: " + ", ".join(f"{stages[st]} {st}" for st in ("in progress", "just finished", "held back", "posted") if st in stages))
    print(f"wrote {os.path.relpath(out, root)} ({os.path.getsize(out) / 1024:.0f} KB), {made} new thumbnail(s)")


def main():
    ap = argparse.ArgumentParser(description="Build the edit dashboard (dashboard/index.html).")
    ap.add_argument("command", nargs="?", default="build", choices=["build", "set", "scan"])
    ap.add_argument("args", nargs="*")
    ap.add_argument("--root", default=".", help="the project root (default: the current folder)")
    ap.add_argument("--no-scan", action="store_true", help="do not add renders in out/ that are missing from the log")
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    log_path = os.path.join(root, "dashboard", "log.json")

    if a.command == "scan":
        settings = merged(DEFAULTS, load(os.path.join(root, "dashboard", "settings.json"), None))
        found = unlogged(root, load(log_path, {"videos": []})["videos"], settings["page"]["skip_groups"])
        for key, info in sorted(found.items()):
            print(f"not logged: {key}  ({len(info['files'])} file(s))")
        print(f"{len(found)} render(s) in out/ are not in the log")
        return
    if a.command == "set":
        if not a.args:
            sys.exit('usage: dashboard.py set "<title>" status=rendered seconds=62.4 beats=8 versions=1 group="..." file="out/..."')
        log = load(log_path, {"videos": []})
        v, new = set_video(log["videos"], a.args[0], a.args[1:], root)
        save(log_path, log)
        print(("added: " if new else "updated: ") + json.dumps(v, ensure_ascii=False))
    build(root, not a.no_scan)


if __name__ == "__main__":
    main()
