# The edit dashboard

One page that shows what the AI editor has done for the creator: how many
videos it edited, the hours that saved against editing by hand, the money that
saved against hiring an editor, and where every video sits in the pipeline.
It is a visual indicator of value, not an invoice: every figure is an
estimate, and the page says so.

```
dashboard/
├── log.json        # one entry per video. You keep this up to date.
├── settings.json   # the assumptions (rates, hours) and the page settings
├── thumbs/         # one small frame per video (a cache)
└── index.html      # the page: one self-contained file, rebuilt by the script
```

The page is built by `scripts/dashboard.py` from `components/dashboard.html`.
It needs only Python's standard library, plus ffprobe and ffmpeg for lengths
and thumbnails. Nothing is copied: the whole folder stays under about 2 MB.

## Keep the log as the work happens

Run one command at each stage. It updates the entry and rebuilds the page.

```bash
python3 "$SKILL/scripts/dashboard.py" set "<Title>" status=footage
```

| When | Set |
| --- | --- |
| A new take comes in and the creator asks for an edit | `status=footage` |
| The silence cut is done | `status=cut` |
| The storyboard is published | `status=storyboard beats=<beats on the storyboard>` |
| The final render is delivered | `status=rendered beats=<n> versions=<n> file="out/<Video>/<Video>.mp4"` |
| The creator says it is being held back | `hold=1` (and `hold=` when it goes out) |

Naming the render with `file=` reads its length off the file and takes the
thumbnail from it, and the first move to `rendered` stamps today's date. A
re-render after notes needs nothing unless the beats, the versions or the
length changed (pass `file=` again to re-read the length). If the creator
sorts `out/` into series folders, add `group="<the series>"` and the page
splits the totals by series.

**Posted is automatic.** The creator never has to say a video went out: a
rendered video shows as "Just finished" for `page.post_after_days` (3 by
default), then moves to the posted wall by itself. Only a video they are
holding back (a brand deal waiting on approval) needs `hold=1`. `status=posted`
still works when they do say it.

Do this without being asked and without narrating it. Bring the dashboard up
only when the creator asks about it.

## What the fields mean

- **One entry per video.** Four hook versions of one body are one video with
  `versions=4`. A clean copy (no captions, no music) is a version too. A
  re-render after notes is not a version. A part two is a new video.
- **`beats`** is the number of motion graphic moments: the beats on the
  storyboard. With no storyboard, count the designed moments in the
  composition (a full screen, a split, an overlay sequence). Plain talking
  head with captions is not a beat.
- **`scope`** is `full` (cut, captions, music, graphics: the default),
  `captions` (captions on a video the creator already edited) or `motion`
  (graphics clips delivered for someone else's edit).
- **`status`** is `footage`, `cut`, `storyboard`, `rendered` or `posted`.
  `skip` hides an entry that is not a video (a sample, a test).
- **`est`** lists the fields that were estimated, for example
  `est=beats,seconds`. The page marks those videos. A value you set by hand
  comes off the list by itself. Never put a guess in without marking it.
- `thumb_src` points the thumbnail at another file (the take) when the render
  is gone. `note` is for you.

A render in `out/` that nobody logged is added by the next build with
estimates (one motion graphic per 8 seconds, every full-length file a
version) and marked. Correct it with `set` when you know better. A group
folder that holds no videos goes in `page.skip_groups` in the settings.

## The page

Three totals, where the value comes from (by kind of work, and month by
month), then **Edits**: an "In progress" card (footage, cut or storyboard,
only when something is there), "Just finished", and every posted video as a
wall of thumbnails by month. Hovering or tapping a thumbnail gives its
figures; the full table is behind the Table button.

## The sums

For each finished video (`rendered` or `posted`):

- **What an editor would charge** = one full edit, plus each motion graphic,
  plus each extra version.
- **Hours by hand** = hours per finished minute, plus time per motion graphic,
  plus time per extra version.
- **Hours saved** = hours by hand, less the creator's own time per video.
- **Money saved** = the editor's total, less the AI plan for every month from
  the first video to the last.

The defaults are in `settings.json` with the pages they were read from. They
are midpoints of published freelance ranges, and the per-graphic time and the
extra-version figures are plain estimates. The creator can change any of them
on the page (kept in their browser) or ask you to change the defaults in
`settings.json`. If the creator gives you their real numbers (what their
editor charged, their AI plan), use those.

## Theme

The page ships with a neutral light and dark look. To give it the creator's
look, list CSS files under `page.theme` in `settings.json`; they are inlined
after the page's own CSS, in order. A theme redefines the tokens listed at
the top of `components/dashboard.html`, in the same three blocks (light, dark
under the media query, dark under `[data-theme="dark"]`); a Google Fonts
`@import` on its own line becomes a font link. The storyboard page reads the
same tokens, so one file themes both (pass it to `storyboard.py --theme`).
Put the theme file next to the profile in `brand/`, never in the skill. Offer
this once the creator has a look they like. `presets/michaels-style/kit/pages-theme.css`
is a worked example (Michael's site look).

## Showing it

When the creator asks for the dashboard, rebuild it and open the page
(`open dashboard/index.html`; on Windows `start "" dashboard\index.html`). It
is one file with the thumbnails inside it,
so it also works sent to a phone or published as a private page. Report
the totals the script prints, as printed. Do not round them up, and when the
creator asks how a number was reached, show the assumptions.

The first time you build it for a creator, name the three assumptions that
move the totals most (the price of an edit, the price of a motion graphic,
what their AI plan costs a month) and ask once whether any should change.
