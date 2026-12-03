# Setup

The tools the skill runs, how to install each, and how to start a project from
nothing. Run the check first; it only looks and prints the fix for anything
missing:

```bash
bash "$SKILL/scripts/setup-check.sh"
```

`$SKILL` is this skill's folder (the base directory shown when the skill
loads). Run every command from the project root.

**Platforms:** Mac and Windows, both in the plain Claude Code app. Linux works
with the same commands as the Mac (apt instead of brew). On Windows, follow
"On Windows" below: same steps, Windows tools, and the same simple flow for
the creator. Never send a creator to WSL or a virtual machine.

## The tools

On a Mac, the installs below use Homebrew. Without it, the creator installs
it first from https://brew.sh (one line pasted into Terminal; it asks for
their Mac password, so they run it, not Claude). On Windows they use winget,
which is already there (below, "On Windows").

| Tool | What it does here | Mac | Windows / Linux |
| --- | --- | --- | --- |
| Node 18+ | runs Remotion | `brew install node` | `winget install --id OpenJS.NodeJS.LTS -e` |
| ffmpeg + ffprobe | probes, cuts audio, contact sheets | `brew install ffmpeg` | `winget install --id Gyan.FFmpeg -e` |
| whisper.cpp | word-level transcripts, offline | `brew install whisper-cpp` | the release files (below) |
| whisper models | the speech models whisper reads | the `curl` below | same |
| Python 3 + numpy + Pillow | the measuring scripts | `python3 -m venv .venv && .venv/bin/pip install numpy pillow` | `winget install --id Python.Python.3.12 -e`, then `py -m venv .venv && .venv/Scripts/python -m pip install numpy pillow` |

The models, once per project (into `models/`): `base.en` (about 150 MB) for
the transcript, `small` (about 480 MB, multilingual) for re-timing captions
and for other languages (`--model small --lang es`):

```bash
mkdir -p models
curl -L -o models/ggml-base.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin
curl -L -o models/ggml-small.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin
```

Building whisper.cpp from source instead (Mac or Linux):

```bash
git clone https://github.com/ggml-org/whisper.cpp bin/whisper.cpp
cmake -S bin/whisper.cpp -B bin/whisper.cpp/build && cmake --build bin/whisper.cpp/build -j --config Release
```

`transcribe.mjs` finds a local build in `bin/whisper.cpp/`, `whisper-cli` on
the PATH, or whatever `WHISPER_CLI` / `WHISPER_MODEL` point at.

**Python.** The scripts need numpy and Pillow. A project venv is the safe way
(Homebrew's Python refuses system-wide installs): `python3 -m venv .venv &&
.venv/bin/pip install numpy pillow` (Windows: `py -m venv .venv &&
.venv/Scripts/python -m pip install numpy pillow`). When the venv's Python
exists (`.venv/bin/python`, or `.venv/Scripts/python.exe` on Windows), run
every script with it instead of `python3`. Another Python that already has
both works too; note it in the profile (Workflow: "Python: <path>") so every
later video uses it.

## On Windows

Claude Code on Windows runs its commands through Git Bash, so the skill's
bash commands and scripts work as written. What changes is how tools get
installed and a few everyday commands. Use these, without asking the
creator to learn anything new:

| Job | Mac | Windows |
| --- | --- | --- |
| Install a tool | `brew install <name>` | `winget install --id <Id> -e` (built into Windows 10 and 11; the table above has each Id) |
| After installing | nothing | the tool is on the PATH only in a **new** session: tell the creator to start a fresh Claude Code session in the same folder, then re-run the setup check |
| Admin prompt | Homebrew asks for the Mac password once | some installers pop a Windows "allow changes?" box: tell the creator to click Yes |
| whisper.cpp | `brew install whisper-cpp` | download `whisper-bin-x64.zip` from the latest release at github.com/ggml-org/whisper.cpp/releases (ask first), unzip it, and put `whisper-cli.exe` with its `.dll` files in `bin/whisper.cpp/build/bin/`; `transcribe.mjs` and the setup check look there |
| Project Python | `.venv/bin/python` | `.venv/Scripts/python.exe` (`python3` is often a Store shortcut that does nothing: use `py` to make the venv) |
| Open a folder or page for the creator | `open "public/raw footage"` | `start "" "public/raw footage"` |
| iPhone HDR footage | `avconvert` (SKILL.md, step 1) | the ffmpeg tone map in SKILL.md, step 1 (Gyan's ffmpeg build has `zscale`) |
| App icons as images | `sips` from the app bundle | ask the creator for a PNG of the icon |
| Paths | as is | forward slashes work everywhere in Git Bash; quote paths with spaces |

Everything else (Remotion, the renders, the storyboard page, the review kit)
is the same on both. If a command fails on Windows, find the Windows
equivalent yourself and carry on; say what you used in one line, and note it
in the profile (Workflow) if it will come up again.

## A new project

When the folder has no Remotion project, set one up. Ask first, in plain
words: "I'll set up a free video toolkit in this folder (about 1 GB, a few
minutes). OK?"

```bash
npm init -y
npm i remotion@4.0.475 @remotion/cli@4.0.475 @remotion/google-fonts@4.0.475 react@19.2.3 react-dom@19.2.3
npm i -D typescript@5.9.3 @types/react@19.2.7
mkdir -p src/shared "public/raw footage" "public/screen-recordings" public/images public/logos \
  "public/music pack" "public/sound pack" brand out .scratch
```

Pin those versions: the skill's components and gotchas were proven on
Remotion 4.0.475. Then write three files:

`src/index.ts`
```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";
registerRoot(RemotionRoot);
```

`src/Root.tsx` (each video adds its `<Composition>` here)
```tsx
import React from "react";
export const RemotionRoot: React.FC = () => <></>;
```

`remotion.config.ts`
```ts
import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
```

`tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2018", "module": "commonjs", "jsx": "react-jsx", "strict": true,
    "noEmit": true, "esModuleInterop": true, "resolveJsonModule": true, "skipLibCheck": true
  },
  "include": ["src"]
}
```

Add `"dev": "remotion studio"` to `package.json` scripts so the creator can
open Remotion Studio with `npm run dev` if they ever want to scrub a video.

## Folders the creator fills

| Folder | What goes in |
| --- | --- |
| `public/raw footage/` | talking-head takes, as filmed (.mov is fine) |
| `public/screen-recordings/` | screen captures |
| `public/images/`, `public/logos/` | screenshots, photos, real logo files |
| `public/music pack/` | music beds they own or licensed |
| `public/sound pack/` | sound effects (or generate some: `scripts/make-sfx.py`) |

Tell a new creator this once, in plain words, and open the folder for them
(`open "public/raw footage"` on a Mac, `start "" "public/raw footage"` on
Windows): "I've opened the folder for your
videos. Drop your video in there, then tell me what you want." Never
download media for them (`real-assets.md`).

## Optional extras

None of these are needed to edit a reel; each adds a capability.

- **The anatomy skill** (isometric explainer figures, recommended for
  Michael's style): `git clone https://github.com/wheresryan22/anatomy
  ~/.claude/skills/anatomy`. The iso kit in `components/iso/` works without
  it; the skill adds its design method and examples (`isometric-figures.md`).
- **HyperFrames** (shader transitions, real 3D, liquid glass rendered as
  single assets): `hyperframes-hybrid.md`.
- **Claude in the desktop app with claude.ai artifacts:** the storyboard
  page then saves notes to the cloud and works on a phone. Without it the
  storyboard is a local page (`storyboard.md`, "Local mode").
