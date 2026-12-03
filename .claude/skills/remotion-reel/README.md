# Remotion Reel: edit your reels by talking to Claude

A Claude Code skill that edits vertical short-form videos (Reels, TikTok,
Shorts) for you. You film a talking head, drop it in a folder, and tell Claude
what you want. It cuts the pauses, writes captions timed to every word, adds
your hook, builds motion graphics, lays in music and sound, and renders the
video. You never open an editor.

It learns your style: a three-minute interview the first time, then every
note you give ("never zoom in on my face") can be saved as a rule it follows
from then on.

## What you need

- A Mac or a Windows PC (Linux works too)
- Claude Code (the desktop app or the terminal)
- About 2 GB of free space for the tools and speech models

Claude checks and sets up the rest with you on the first run: Node, ffmpeg,
whisper (offline speech-to-text), Python, and a Remotion project.

## Install (once)

This is a Claude Code skill. Don't upload it in claude.ai's Settings >
Skills: it runs video tools on your own computer, so it only works in Claude
Code.

1. **Make an empty folder for your videos,** for example `Desktop/My Reels`.
2. **Open Claude Code and start a new session in that folder.** In the
   desktop app, pick the folder when you start the session.
3. **Drag this zip into the chat and say:**

   > Install this skill: unzip it into .claude/skills in this folder.

   Claude unzips it so the skill sits at `.claude/skills/remotion-reel/`
   inside your folder.
4. **If Claude doesn't seem to know the skill yet,** start a fresh session in
   the same folder.

Prefer to do it by hand? Unzip it and move the `remotion-reel` folder to
`My Reels/.claude/skills/remotion-reel` (create the folders if needed).
Folders starting with a dot are hidden on a Mac: press Cmd+Shift+. in Finder
to see them. To use it in every project instead, put it in
`~/.claude/skills/remotion-reel`.

## Setup (once, about 10 minutes)

In that same folder, say:

> Set me up to edit my reels.

Claude runs a setup check and installs what's missing, asking you first (the
video tools, the speech-to-text models, a Remotion project). If your Mac has
no Homebrew yet, it gives you one line to paste into Terminal; you run that
one yourself because it asks for your Mac password. On Windows it uses
winget, which is already built in: click Yes if Windows asks to allow
changes, and start a fresh session when Claude says so (that's how Windows
picks up newly installed tools).

Then it interviews you: three quick rounds of multiple choice about your
videos, your pace, your style, colours, captions and music. Your answers
become your profile. Finally it opens the folder where your videos go.

## Your first video

1. Film yourself talking, vertical, like any reel.
2. Put the file in the `public/raw footage` folder Claude opened for you
   (it's inside your project folder).
3. Tell Claude what you want, in plain words:

   > Edit my new video. Hook: "3 apps I can't live without". Show my
   > screenshots from public/images when I name each app.

4. Claude builds a **storyboard**: a page with a short clip of every moment
   of the edit. Rate each one Keep, Maybe or Drop, add notes, hit Submit,
   and say "done" in the chat (if the page can't save your notes online, it
   copies your review for you to paste into the chat).
5. Claude applies your notes and renders the final video into `out/`. If a
   note sounds like it applies to every video ("never zoom in on my face"),
   it offers to save it as a rule.

## Styles

You pick one during the interview, and you can change it any time:

- **Clean:** captions and a hook, nothing else. The fastest way to a finished
  video.
- **Editorial:** a documentary-explainer look. Every pause cut, your opening
  words as a big one-word-at-a-time hook, serif captions with key words in
  butter yellow, and your screenshots and photos turned into prints on paper:
  a highlighter sweeps across the line you say and the camera pulls focus
  onto it.
- **Michael's style:** the style of Michael's own reels. Tight cuts, a working
  3D-style object that explains each idea, real screens as proof, full-screen
  moments and split screens. The most designed, and the most work per video.

On top of any style, a video can be a **listicle** (one numbered headline at a
time), a **tutorial** (screen recordings with smooth zooms) or a **brand
deal** (the partner's colours and logo, plus a clean version without
captions).

## Your dashboard

Ask any time:

> Show me my dashboard.

Claude opens one page with the videos it has edited for you, the hours that
saved you against editing by hand, the money it saved you against hiring an
editor, and where each video sits (in progress, just finished,
posted). The prices and times behind the numbers are typical freelance
figures; change them on the page to match what you would really pay. A finished video
moves to the posted wall by itself after a few days; tell Claude only when you
are holding one back.

## Your profile

Everything about your style lives in one file, `brand/BRAND.md`, written by
the interview. Open it any time to see or change your settings. The **Rules**
section at the bottom fills up as you give feedback; those rules beat
everything else, so the more you edit with it, the more it edits like you.

## Tips

- **Talk to it like an editor.** "Make the captions bigger", "cut the pause
  after 'so'", "show my analytics screenshot when I say 10k".
- **Give your own images.** Put screenshots, logos and photos in
  `public/images/` and `public/logos/`. It never downloads images from the
  internet for you.
- **Music:** put tracks you own or licensed in `public/music pack/`.
- **Say "always" or "never"** when something should apply to every video, and
  it will offer to save it as a rule.
- **Renders take a minute or two.** Notes on one moment come back as just
  that moment, so you don't have to rewatch everything.

## What's inside

| Folder | What it is |
| --- | --- |
| `SKILL.md` | the instructions Claude follows |
| `references/` | the detailed how-tos (setup, interview, captions, graphics, storyboard...) |
| `presets/` | the styles and formats, plus the code kit for Michael's style |
| `components/` | ready-made pieces: captions, hooks, the storyboard page, 3D-style objects |
| `scripts/` | the measuring and cutting tools Claude runs |
