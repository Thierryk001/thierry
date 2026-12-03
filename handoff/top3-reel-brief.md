# Handoff: "Montreal's top 3 for home value growth" reel

Paste this whole file as the first message of a new Claude Code session.

## What I need
Edit my talking-head reel. I filmed the script on camera, with mistakes and retakes inside the same clips. Cut the mistakes out, keeping the take that **sounds** best and **looks** best. Then add photos of each neighbourhood, captions, a hook, price cards and music, show me a storyboard to review, and render a 1080x1920, 30 fps video for Instagram Reels and TikTok.

## Format and tone
- Vertical 9:16, 1080x1920 at 30 fps, about 35–40 seconds.
- Tone: serious, natural and professional. No hype.
- Data rule: use only 2015 vs 2024. **Do not use 2025 or 2026 figures.**

## The script I recorded (final wording)
1. Hook (new, recorded instead of my original line 1): "Between 2015 and 2024, these Montreal neighbourhoods almost doubled in price."
2. "The average of the city used to be $510,000 and now it's $927,000."
3. "A lot of areas grew a lot faster than that though."
4. "Using the city's own assessment data, here are the top three."
5. "In third, Sainte-Anne-de-Bellevue. The average home there went from $383,000 to $740,000."
6. "Second is the Sud-Ouest borough, which takes in neighbourhoods like Saint-Henri, Pointe-Saint-Charles and Côte-Saint-Paul. Across the borough, values went from $416,000 to $853,000, the most of any borough in the City of Montreal."
7. "And first, by a hair, is Kirkland in the West Island. From $498,000 to $984,000. Home values there nearly doubled."
8. "Curious about your area? Drop your neighbourhood in the comments and I'll send you the numbers for your borough."

Le Sud-Ouest must be described as the whole borough. Saint-Henri, Pointe-Saint-Charles and Griffintown are not one neighbourhood.

## The numbers
Source: City of Montreal assessment rolls, average single-family assessed values, July 2015 vs July 2024. These are assessed values, not sale prices.

| Rank | Area | 2015 | 2024 | Growth |
|---|---|---|---|---|
| 1 | Kirkland | $498,100 | $983,500 | +95.7% |
| 2 | Le Sud-Ouest (borough-wide) | $415,900 | $853,300 | +95.5% |
| 3 | Sainte-Anne-de-Bellevue | $382,600 | $740,400 | +94.2% |
|   | Whole island | $510,100 | $927,300 | +81.8% |

- "By a hair" is accurate: Kirkland beats Le Sud-Ouest by 0.2 points.
- "The most of any borough" is true because Kirkland and Sainte-Anne-de-Bellevue are separate cities on the island, not boroughs.
- On screen, round to $498K → $984K (+96%), $416K → $853K (+96%) and $383K → $740K (+94%).
- The full ranking page is at https://claude.ai/artifact/64gZ7wTAhEFt5U5UxTiRDP.

## Clips reviewed so far
All clips are iPhone .MOV files: H.264, 1080x1920, 60 fps, SDR (bt709). The framing is the same in every clip:
- Me centred, with curly hair and glasses, wearing a grey quarter-zip, shirt and tie.
- I hold a furry mic at my chin in my right hand.
- Behind me: a beige wall with an abstract painting, and white flowers on a dark cabinet at right.
- My eyes are around y≈850 and the mic around y≈1090.
- Put captions just under the mic, and photos and price cards above my head.

| Clip | What I say | Verdict |
|---|---|---|
| IMG_5453 | "Between 2015 and 2024, these Montreal neighbourhoods almost doubled in price." | Keep. This is the hook. |
| IMG_5454 | "...the average of the city was $210,000." | Discard. The number is wrong. |
| IMG_5455 | "The average of the city used to be $510,000 and now it's $927,000." | Keep. |
| IMG_5456 | "A lot of areas grow a lot faster than that though." | Use only if there's no retake. It says "grow" instead of "grew". |
| IMG_5457 | "Using the city's own assessment data, I concluded that..." | Discard. It trails off. |
| IMG_5458 | "Using the city's own assessment data, here are the top three." | Keep. |
| IMG_5460 | "The average home there was $383,000 to $740,000." Then a pause and a re-said "$740,000" at about 7–9 s. | Keep. Use the better of the two "$740,000"s. Whisper missed the re-say until that stretch was transcribed separately. |

Still to come:
- IMG_5459, which probably has "In third, Sainte-Anne-de-Bellevue".
- The Sud-Ouest line, the Kirkland line and the comment ending.
- Possibly a "grew" retake.

Several of my uploads in chat were turned into still photos. Send videos as files, or use the upload page below.

## Where my files are
- **Upload page:** https://claude.ai/artifact/KwbnNWWiMACiwMakyCkRFa
  - This is a private upload page I own. Videos uploaded there are stored as artifact assets.
  - Each upload's `{name, size, type, parts[]}` is listed in the db collection `uploads`.
  - To pull the files: run ArtifactData `list` on `uploads`, then Artifact `read` with `path` = each asset id, and save them to `public/raw footage/`.
  - Files over 20 MB are uploaded as consecutive byte slices (`parts`). Concatenate the parts in order to rebuild the original file.
- The work from the first session was never pushed to GitHub, because Claude's GitHub access to this repo failed. A new session starts from a fresh clone, so it will **not** have my clips, photos, editing toolkit or the brand file. I'll re-send the photos and the toolkit if needed.

## Neighbourhood photos (I supply them; never download images from the web)
Most are small, 387–1024 px wide, so use them inside framed cards rather than full-bleed.

- **Kirkland:**
  - Commercial area aerial at sunset
  - Autumn homes aerial (the best one)
  - REM station
  - Locator map
  - Waterfront park, which may not be Kirkland; ask me before using it
- **Le Sud-Ouest:**
  - Stone clock building, location unknown; ask me first
  - Brick mill
  - Canada Malting tower
  - Row houses
  - Canal with people and silos, vertical (the best one)
  - Atwater boats at sunset
  - A borough map
- **Sainte-Anne-de-Bellevue:**
  - Boardwalk at sunset (the best one)
  - Rue Sainte-Anne
  - Canal lock aerial
  - Village aerial, which has black letterbox bars to crop
  - Map with the west tip in red

For each area, show the map first, then the photos.

## My editing style (brand profile)
- **Style:** Clean.
- **Workflow:** you build it, and I review a storyboard before the first draft, every video.
- **Captions:** white Inter 800 with a black outline, about 78 px, 1–3 words per chunk, casual lowercase.
- **Hook:** a white text sticker (black text on white) from frame 1, up to about 4 s, two lines at most.
- **Colours:** a new palette for each video. For this one, use Montreal blue, white and red.
- **Never:** no emojis on screen, and no neon or purple "AI" colours.
- **Music:** ask each video. For this one I chose a calm synthesized bed about 17 dB under my voice.
- **Sound effects:** subtle, only on the opening title and the section titles.
- **Pace:** ask each video. Tight cuts mean no pause over 0.1 s; natural cuts allow pauses up to 0.35 s.
- **Safe area:** x 90–990, y 285–1635.
- **Graphics:** a rank card per area (for example "3. Sainte-Anne-de-Bellevue" with $383K → $740K and +94%) above my head, with each number appearing as I say it. Add a small note on Le Sud-Ouest listing the neighbourhoods it includes.
- **End card:** "Average single-family assessed values. City of Montreal, July 2015 vs. July 2024. Not sale prices."

## Caption for the post
> Where did Montreal home values grow the most over the past decade?
>
> 1. Kirkland: $498K → $984K (+96%)
> 2. Le Sud-Ouest borough: $416K → $853K (+96%)
> 3. Sainte-Anne-de-Bellevue: $383K → $740K (+94%)
>
> For comparison, the island average went from $510K to $927K.
>
> Le Sud-Ouest includes Saint-Henri, Pointe-Saint-Charles, Côte-Saint-Paul and more. The City reports one figure for the whole borough, not for each neighbourhood.
>
> Want to know how your area did? Comment your neighbourhood and I'll send you the numbers.
>
> Source: City of Montreal assessment rolls, average single-family values, July 2015 vs. July 2024.

Hashtags: #Montreal #MontrealRealEstate #RealEstate #Immobilier #Kirkland #SudOuest #WestIsland

## Technical notes from the first session
- **Stack:**
  - Remotion 4.0.475, React 19, ffmpeg.
  - whisper.cpp for word timings, with the `ggml-small` model; base.en misses short re-says.
  - My "remotion-reel" editing toolkit (a skill with presets, components and scripts) was installed from files I uploaded.
- **Hosts the cloud environment needed allowed:** huggingface.co, cas-bridge.xethub.hf.co, cdn-lfs.hf.co and us.aws.cdn.hf.co, for the whisper models.
- **Rendering:**
  - `remotion.media` is blocked, and Remotion's headless shell fails TLS behind the proxy.
  - Point Remotion at the preinstalled full Chromium instead: `Config.setBrowserExecutable("/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); Config.setChromeMode("chrome-for-testing");`
- The clips are 60 fps; conform them to 30 fps when cutting.

## Next steps
1. Get the remaining clips (IMG_5459, Sud-Ouest, Kirkland, the ending, any "grew" retake) from the upload page.
2. Transcribe every clip. Choose the best take of each line: no mistakes, eyes on the lens, settled expression. When takes tie, use the later one.
3. Ask me tight or natural pacing, then cut and re-time the captions.
4. Build the storyboard: the hook sticker, the photo sequence for each area, the rank cards, music and sound effects. I review it.
5. Render, check the audio levels, and send me the video.
6. Later: a second reel, "You can't change the neighbourhood", in Clean + listicle with a two-thirds layout and B-roll.
