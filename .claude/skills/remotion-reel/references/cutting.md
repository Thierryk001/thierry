# Cutting the take

How the raw take becomes the cut every frame of the edit hangs on: the
silence cut, a re-recorded clip swapped in, two trial-reel versions that
share one body, and moving everything when the cut changes. The cut is a
segment list the composition plays from the original take; no cut master file
is written (SKILL.md, "Sources stay where the creator put them").

## The silence cut

How tight is the profile's Pace: **tight** is no pause longer than 0.1 s
anywhere, at clip joins and between phrases (`--maxgap 0.10`, the default);
**natural** keeps pauses up to about 0.35 s (`--maxgap 0.35`). On a tight
style, loose joins are the most common cutting note creators give.

```bash
python3 "$SKILL/scripts/silence-cut.py" "public/raw footage/take.mov" src/<video>/data/cuts.json \
  --maxgap 0.10 --start-at 245:257
```

What it does, and why each part matters:

- **Threshold from the room.** Speech is RMS about 13 dB over the take's own
  floor (10th percentile of 10 ms windows). A fixed -32 dBFS can sit only
  ~5 dB over a room, so breaths and room echo count as speech and every join
  keeps 0.15-0.23 s of air.
- **Short tails.** At most 60 ms of fricative tail after speech and 30 ms of
  lead before it (the "s" of *views*), then 10-45 ms of air per edge, cut on
  frame boundaries. The old 150 ms / 100 ms hiss allowance was the other half
  of the loose joins.
- **Never across a clip join.** Segments split at the take's joins (scene
  detect at 0.05, or `--joins`).
- **Clip heads.** A clip can open on camera-start hiss or a lip click before
  the first word (creators hear it as "a weird audio clip"). Read the voice
  envelope at 5 ms and start that clip on the first word with
  `--start-at JOIN:FRAME`. If the noise is in the recording itself, say so; a
  re-record fixes it best (below).

Read its report every time: frames kept, any **clear speech removed** (should
be none, or only the click you meant to drop) and the **longest dead air**
left (room-tone level with no hiss; on a tight cut, 80 ms or less).

**Listicles and camera stops.** A listicle keeps its natural pauses between
items even on a tight style (they give each item room), but every camera stop
still goes: where the creator lowers the mic or reaches to stop recording and
starts again, cut from the last frame the mic is at the mouth to the frame it
is back up, leaving a pause like their natural ones (10-20 frames). Quiet stretches that
carry breath or an "s" are sound, not silence.

Then make the segment list (`$SKILL/scripts/cut-segments.py`, which drops the breath
and click fragments kept at clip joins) with a temporary cut-audio WAV,
transcribe that WAV once, and build captions on it. The composition plays each
segment from the original with `<Sequence from={at}>` and `trimBefore`, video
and audio alike. Map anything measured on the uncut take (its scene cuts, a
gesture) into cut frames through the segments: `at + frame - src[0]`.

## A re-recorded clip

When the creator re-records one clip (an audio fault, a better line), it comes
as its own file. Do not splice it into the raw take:

1. Silence-cut it with the same script, in place in the creator's folder.
2. Merge its segments into the list: each segment records its source file
   (`{"file": 0|1, "src": [a, b], "at": c}`), and a change of file counts as a
   real camera cut (framing changes happen only there).
3. Compose the transcript: the words before the clip as they were, the new
   clip's own words mapped through its segments, everything after shifted by
   the change in length. Never re-transcribe the whole cut.
4. Re-measure the new clip: framing, gestures (where they point), and any word
   whisper squeezed (key fixes by word index, timing fixes too).
5. Everything after the clip moves by the length difference; graphics inside
   the clip are re-placed from its own words and gestures.

## Two versions for trial reels

When the first clips of a take are alternative intros, build one composition
with a version prop:

- One segment list per version (intro A + body, intro B + body). The body is
  the same segments in both, so a body beat is always the same number of
  frames after the body starts (`segments-<v>.json` records `body`).
- Write every body graphic and cue in version 1 frames and mount them in a
  `<Sequence from={body - V1_BODY}>`. A version then needs only its intro
  (hook, opener timing, intro cues).
- Caption the body once: version 2's body captions are version 1's, shifted.
  Rebuilding them from the second cut moves some by a few frames.
- Prove it: a frame diff of the two renders after the intro should be zero.
- Change only the intro, so the trial reels test the intro alone. Each version
  gets its own hook; if the intro's wording clashes with the body ("two
  things" against "three steps"), keep numbers out of that hook.

## When the cut changes after graphics exist

Never shift frames by a uniform offset (a recut removes different amounts in
different places). Map every old frame through the source frame it shows:
old cut frame -> source frame (old segments) -> new cut frame (new segments;
a removed frame snaps to the next kept one). Remap the transcript the same way
(not re-transcribed), rebuild the captions, then rewrite every frame constant
from the map and check each graphic still lands on its word.
