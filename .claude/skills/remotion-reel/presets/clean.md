# Style: Clean

Captions and a hook over the talking head, and nothing else. The fastest way
to a finished reel, and the right start for a creator who has never edited:
their first video can be done in one sitting.

Pick it when the content carries itself (stories, opinions, quick tips), or
as a first step before moving to a fuller style.

The creator's profile beats anything here.

## Pace

- **Natural cut:** pauses up to 0.35 s stay, so it still breathes
  (`silence-cut.py --maxgap 0.35`). Always cut dead air at the head and tail,
  camera starts and stops, and false starts the creator points out.

## Captions

- On by default: `components/Caption.tsx`, outlined (white Inter 800, a black
  outline painted behind the fill), 2-3 words per chunk, under the chin
  (measured per take, `captions.md`).
- Casual case (lowercase except names and "I"), no periods.

## Hook

- `TextHook` variant `white` (black text on white, Instagram's own sticker
  look) from frame 1 until the first cut or about 4 s; two lines at most.

## Graphics

- None by default. If the creator names a moment ("show my screenshot
  here"), one overlay, big and centred, eyes visible (`motion-graphics.md`,
  section 5).
- No full screens, no splits.

## Colour and type

- Inter only. No palette needed; the caption and hook are black and white.

## Music and sound

- Music only if the creator wants it: a bed about 17 dB under the voice
  (`audio.md`). No sound effects.

## Workflow

- Storyboard on by default, short: one beat for the hook, one for the
  captions, one per overlay. A creator can turn it off in their profile.

## Out

Zoom punch-ins inside a take; emojis; captions that animate per word.

## Preview (onboarding)

Hook: `TextHook` white. Caption: one outlined chunk under the chin. Graphic:
none (show a second caption chunk instead).
