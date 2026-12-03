# Real assets

Real photographs, objects, screenshots and footage, staged as exhibits next to
the code-made graphics. Code alone looks like every other AI-made animation; the
real assets are what make a full screen feel designed. The creator's look for
them (ground, accent, treatment) comes from the brand sheet's house style.

## Where they come from: the creator

**Every image and screenshot comes from the creator.** Never search for,
scrape or download images or screenshots from the web (stock sites, Wikimedia,
museum archives, image search), and never drive a browser to fetch them: bulk image fetching can get an
account suspended, and the creator's own material is what makes the video
theirs.

Use, in this order:

| Source | Good for |
| --- | --- |
| The creator's own material | reels, view counts, profiles, pages, screenshots, raw frames: always fine, often best |
| What the creator drops in the assets folders | photos and objects for exhibits (`public/images/`, `public/logos/`, `public/screen-recordings/`), used in place: crop and cut them in code, never copy them |
| Local system files | app icons from installed app bundles (Mac: `sips` to PNG; Windows: ask the creator for a PNG) |
| Code-drawn objects | isometric figures (`isometric-figures.md`), diagrams, redrawn props |

When a beat needs an image the creator has not supplied, name it on the storyboard
(what it shows, which beat, why) and build the beat without it, or with a
code-drawn stand-in, until they add the file. Never fill the gap from the web.

Vary kinds across videos (objects, their own screens, code-drawn figures) so the
style never reads as one period.

## Making exhibits

- **Objects the creator supplies on a light background** become transparent cut-outs:
  `scripts/cutout.py object in.jpg out.png [--crop ...]`. Crop away whatever
  the object stands on first. Check the result on the real ground at full
  size; adjust `--thresh` if shadows survive or light edges get eaten.
- **Sequence plates and contact sheets** become cells:
  `scripts/cutout.py grid plate.jpg prefix --cols 4 --rows 3`.
- **One treatment per video**, from the brand sheet (for example monochrome
  with an autocontrast boost). Brand logos and products keep their own colours.
- **Staging:** a cut-out floats on the ground, lit (a soft haze behind it, a
  thin rim of light, a floor shadow), entering with a short rise. Screenshots
  go in glass frames. The creator's own footage can sit inside a real object
  (their raw frames inside a real film strip).

## Rules

- **Brand logos are always the real files** (`public/logos/`), never redrawn
  in code, even when a drawn version would animate more easily. A raster logo
  animates by turning and scaling into place.
- **No credit or reference text on exhibits** unless the creator asks. Record
  where a file came from in the composition's header comment instead.
- Proof is always the creator's own screenshot or recording, never a stand-in.
