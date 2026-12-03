# Onboarding: the style interview

The first time the skill runs in a project with no `brand/BRAND.md`, interview
the creator before editing anything. Three short rounds of multiple choice
(about three minutes), a few follow-ups in chat, then a profile they approve
by seeing it on their own face.

Run it again whenever they ask ("redo my style", "change my captions"): start
from their current profile and only ask what they want to change.

## Before asking

1. Run the setup check (`setup.md`) and fix what is missing first; the
   interview ends with a render, so the tools must work.
2. Look for a take in `public/raw footage/`. If there is one, measure its
   framing now (SKILL.md, step 3): the stills at the end use it, and framing
   is never a question.
3. Say in one line what is about to happen: "Three quick rounds of questions
   so your edits look like you, then I'll show you a preview on your own
   footage."

## The three rounds

Use the AskUserQuestion tool, one call per round (no tool: ask the same
questions in chat as numbered options). Keep the labels plain; the creator
may never have edited a video. Put the recommended option first.

### Round 1: you and your videos

| Header | Question | Options |
| --- | --- | --- |
| Content | What kind of videos do you make most? (multi-select) | Talking-head tips or education · Tutorials with screen recordings · Stories and opinions · Brand deals and product videos |
| Platform | Where do you post? (multi-select) | Instagram Reels · TikTok · YouTube Shorts |
| Pace | How should the pace feel? | Tight: every pause cut · Natural: a breath between thoughts · Depends on the video |
| Control | How much should I decide on my own? | Build it, I'll review the storyboard (Recommended) · Pitch me ideas before you build |

### Round 2: your look

| Header | Question | Options |
| --- | --- | --- |
| Style | Which style should your videos start from? | Clean · Editorial · Michael's style |
| Colours | Where do your colours come from? | Pull them from my website · A new palette per video · The style's own colours · I'll describe them |
| Captions | Which captions? | White with a black outline · Plain white · Plain, with one key word in my colour · No captions |
| Hook | How should the title text at the top, in the first seconds, look? | A text sticker, there from the first frame · One big word at a time · Plain white text with an outline · No title text |

Give each Style option a `preview` (a small text mockup of a frame) so they
can compare, built from the preset files. For example:

```
Clean                     Editorial                 Michael's style
+----------------+        +----------------+        +----------------+
| [ title text ] |        |    ONE WORD    |        | [ title text ] |
|                |        |  +----------+  |        |  a 3D-style    |
|     (you)      |        |  |screenshot|  |        |  diagram that  |
|                |        |  |==========|  |        |  moves as you  |
|   caption      |        |  +--paper---+  |        |  talk          |
|                |        |  serif KEY     |        |----------------|
|                |        |                |        |  (you) caption |
+----------------+        +----------------+        +----------------+
captions + title,         your screenshots as       screen split in
nothing else              prints, highlighted       two, diagrams,
                          as you say them           the most designed
```

### Round 3: how you work

| Header | Question | Options |
| --- | --- | --- |
| Storyboard | Before the full video, want a page of short clips (one per moment of the edit) to rate and comment on? | Yes, every video (Recommended) · Only when there are lots of graphics · No, straight to the full video |
| Music | Music under your voice? | Yes, from my music folder · Ask me each video · No music |
| Sound | Sound effects? | Subtle: only on the opening title and section titles · Lively: most graphics land with a sound · None |
| Never | Anything you never want? (multi-select) | Emojis · Sudden zooms on my face · Neon / purple "AI" colours · Busy animated backgrounds |

### Follow-ups, in chat

Only for what the answers opened up, one message:

- Website picked: ask for the link, then read its CSS for colour tokens and
  fonts (fetch the page; never download images from it).
- "I'll describe them": ask for the colours and any fonts they use.
- Music from a folder: confirm the folder (`public/music pack/` by default)
  and ask for one or two tracks they like.
- Their name or handle, for the profile title and any on-screen handle.
- If they wrote anything under "Other", ask what it means for an edit.

## Map answers to the profile

| Answer | Profile line |
| --- | --- |
| Content | `Usual formats:` listicle (tips), tutorial (screen recordings), brand deal |
| Platform | `Safe area:` x 90-990, y 285-1635 for all three (Instagram's 4:5 grid crop is the strictest; TikTok and Shorts cover the bottom ~300 px and the right edge with buttons) |
| Pace: tight | `Cut: tight` (`silence-cut.py --maxgap 0.10`) |
| Pace: natural | `Cut: natural` (`--maxgap 0.35`, still cutting camera starts and stops) |
| Pace: depends | `Cut:` the style's default, ask per video in one line |
| Control | `Control: build it` or `Control: pitch me` (`motion-graphics.md`, two modes) |
| Style | `Style:` the preset file; its settings fill every section the creator did not answer |
| Captions, Hook | those sections, naming the component and variant (`captions.md`, `text-hook.md`) |
| Storyboard | `Storyboard: every video` / `when graphics` / `off` |
| Music, Sound | those sections; sound level `subtle` / `lively` / `none` |
| Never | one line each in Rules, dated, "(onboarding)" as the reason |

Answers beat the preset: a creator on Michael's style who picked "Plain
white" captions gets plain white captions.

## The profile file

Write `brand/BRAND.md` from this template. Keep it short and in plain words:
the creator will read and edit it.

```markdown
# Brand profile: <name or handle>

Made by the onboarding interview on <date>. The remotion-reel skill reads
this before every video. Edit it any time, or just tell Claude.

## Style
- Style: <Clean | Editorial | Michael's style> (`presets/<file>`)
- Usual formats: <listicle, tutorial, brand deal>
- Platforms: <...>. Safe area: x 90-990, y 285-1635.
- Control: <build it, review the storyboard | pitch me first>

## Pace
- Cut: <tight: no pause over 0.1 s | natural: pauses up to 0.35 s>

## Captions
- <treatment, component and variant, size>; on by default

## Hook
- <entrance and look>; two lines at most

## Colour and type
- <one palette: ground, ink, accent (hex) | a palette per video, favourites: ...>
- Fonts: <headline, captions>

## Graphics
- <what the style uses; anything they added>

## Music and sound
- Music: <folder, tracks they like | ask each video | none>, about 17 dB under the voice
- Sound effects: <subtle | lively | none>

## Workflow
- Storyboard: <every video | when graphics | off>
- Python: <only if not plain python3>

## Framing (measured, re-check each take)
- <cap or hair top, eye line, chin, mic top: from the first take>

## Rules
<!-- Saved from the creator's feedback, newest first. Rules win over the
     style and the skill's defaults. See references/learning-loop.md. -->
- <date>: <rule> (<their words, or "onboarding">)

## Favourites
<!-- Things they kept and praised: reuse them. -->

## Retired
<!-- Rules and looks they replaced, kept so they never come back. -->
```

## The preview: their face, their style

Before any real video, show them the look. With a take in the folder:

1. Build a throwaway composition (`src/onboarding/Preview.tsx`) on the first
   few seconds of the take: their hook in the chosen look, three caption
   chunks, and one graphic the style would use (a screenshot print with a
   highlighter swipe for Editorial, an iso figure for Michael's style; none
   for Clean).
2. One range render (SKILL.md, step 7), then three stills side by side in
   one contact sheet at `out/Onboarding/preview.png`: hook, caption, graphic.
3. Show it and ask: "Does this look like you? Anything to change?" Changes go
   straight into the profile; ask again until it is a yes.
4. Retire the preview composition (`SKILL.md`, "Retire a video").

No take yet: say the preview will be the first moment of their first
storyboard, write `- Preview: pending (show the look as beat 1 of the first
storyboard)` under Workflow in the profile, and finish the profile now.
Remove that line once they have seen it.

## After the interview

- Tell them where the profile lives and that they can open it any time.
- Tell them the one habit that makes the skill learn: say it plainly when
  something is always or never right ("never zoom in on my face"), and
  Claude will offer to save it as a rule (`learning-loop.md`).
- Then ask for their first video, or start on the take that is waiting.

## Going deeper: a Brand Lab

When a creator wants a look built from scratch rather than a preset, run the
Brand Lab (`brand-sheet.md`): a review page of real motion samples in their
colours, rated Keep / Maybe / Drop over two or three rounds. Offer it after
their first few videos, not during onboarding.
