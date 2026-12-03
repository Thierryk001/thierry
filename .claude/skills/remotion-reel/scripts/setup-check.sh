#!/usr/bin/env bash
# First-run check for the remotion-reel skill. Run it from the project root:
#   bash "$SKILL/scripts/setup-check.sh"
# It only looks; it installs nothing. Each missing piece prints the command
# that fixes it (references/setup.md has the details).

ok=0; miss=0
pass() { printf "  ok    %s\n" "$1"; ok=$((ok+1)); }
fail() { printf "  MISS  %s\n        fix: %s\n" "$1" "$2"; miss=$((miss+1)); }
mac=false; win=false
case "$(uname -s)" in Darwin) mac=true ;; MINGW*|MSYS*|CYGWIN*) win=true ;; esac
# the fix for a missing tool, per platform: brew_or <brew name> <winget id> <linux/other hint>
brew_or() { if $mac; then echo "brew install $1"; elif $win && [ -n "$2" ]; then echo "winget install --id $2 -e   (then start a fresh session so it is on the PATH)"; else echo "$3"; fi; }
$win && echo "(Windows: fixes use winget; see references/setup.md, 'On Windows')"

echo "Tools"
if $mac && ! command -v brew >/dev/null 2>&1; then
  fail "Homebrew (installs the other tools on a Mac)" "the creator installs it from https://brew.sh (paste its one line into Terminal; it asks for their Mac password)"
fi
if command -v node >/dev/null 2>&1; then
  v=$(node -v | sed 's/v//; s/\..*//')
  if [ "$v" -ge 18 ]; then pass "node $(node -v)"; else fail "node $(node -v) (need 18 or newer)" "$(brew_or node OpenJS.NodeJS.LTS 'install Node 20 from nodejs.org')"; fi
else fail "node" "$(brew_or node OpenJS.NodeJS.LTS 'install Node 20 from nodejs.org')"; fi
for t in ffmpeg ffprobe; do
  if command -v $t >/dev/null 2>&1; then pass "$t"; else fail "$t" "$(brew_or ffmpeg Gyan.FFmpeg 'install ffmpeg (apt install ffmpeg)')"; fi
done

W="${WHISPER_CLI:-}"
for p in bin/whisper.cpp/build/bin/whisper-cli bin/whisper.cpp/build/bin/whisper-cli.exe bin/whisper.cpp/build/bin/Release/whisper-cli.exe; do
  [ -z "$W" ] && [ -f "$p" ] && W="$p"
done
[ -z "$W" ] && W=$(command -v whisper-cli 2>/dev/null)
if [ -n "$W" ]; then pass "whisper-cli ($W)"
elif $win; then fail "whisper-cli (speech to text)" "download whisper-bin-x64.zip from github.com/ggml-org/whisper.cpp/releases and put whisper-cli.exe and its .dll files in bin/whisper.cpp/build/bin/ (references/setup.md, 'On Windows')"
else fail "whisper-cli (speech to text)" "$(brew_or whisper-cpp '' 'build whisper.cpp: see references/setup.md')"; fi

M="${WHISPER_MODEL:-}"
for p in bin/whisper.cpp/models/ggml-base.en.bin models/ggml-base.en.bin "$HOME/.whisper/ggml-base.en.bin"; do
  [ -z "$M" ] && [ -f "$p" ] && M="$p"
done
if [ -n "$M" ]; then pass "whisper model ($M)"; else
  fail "whisper model ggml-base.en.bin" "mkdir -p models && curl -L -o models/ggml-base.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin"; fi
$win && ! command -v git >/dev/null 2>&1 && fail "Git for Windows" "winget install --id Git.Git -e"

PY="${PYTHON:-}"
[ -z "$PY" ] && [ -x .venv/bin/python ] && PY=.venv/bin/python
[ -z "$PY" ] && [ -f .venv/Scripts/python.exe ] && PY=.venv/Scripts/python.exe
if [ -z "$PY" ]; then if $win; then PY=python; command -v py >/dev/null 2>&1 && PY=py; else PY=python3; fi; fi
if $win; then VENV_FIX="py -m venv .venv && .venv/Scripts/python -m pip install numpy pillow   (a project venv; the skill then uses .venv/Scripts/python.exe)"
else VENV_FIX="python3 -m venv .venv && .venv/bin/pip install numpy pillow   (a project venv; the skill then uses .venv/bin/python)"; fi
if command -v "$PY" >/dev/null 2>&1 && "$PY" -c "import sys" >/dev/null 2>&1; then
  if "$PY" -c "import numpy, PIL" >/dev/null 2>&1; then pass "$PY with numpy + Pillow"
  else fail "$PY is missing numpy or Pillow" "$VENV_FIX"; fi
else fail "python 3" "$(brew_or python Python.Python.3.12 'install Python 3 from python.org')"; fi

S="${WHISPER_SMALL:-}"
for p in bin/whisper.cpp/models/ggml-small.bin models/ggml-small.bin "$HOME/.whisper/ggml-small.bin"; do
  [ -z "$S" ] && [ -f "$p" ] && S="$p"
done
if [ -n "$S" ]; then pass "whisper small model ($S, for caption re-timing)"; else
  fail "whisper model ggml-small.bin (caption re-timing)" "curl -L -o models/ggml-small.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin"; fi

echo
echo "Project"
if [ -f package.json ] && grep -q '"remotion"' package.json; then
  pass "Remotion project ($(grep -o '"remotion": *"[^"]*"' package.json | head -1))"
  [ -d node_modules/remotion ] && pass "node_modules installed" || fail "node_modules" "npm install"
  [ -f src/Root.tsx ] && pass "src/Root.tsx" || fail "src/Root.tsx" "see references/setup.md, 'A new project'"
else
  fail "no Remotion project in this folder" "see references/setup.md, 'A new project' (Claude can set it up)"
fi
[ -d "public/raw footage" ] && pass "public/raw footage/" || fail "public/raw footage/ (where your takes go)" "mkdir -p \"public/raw footage\" \"public/music pack\" \"public/sound pack\" public/images public/logos"
if [ -f brand/BRAND.md ]; then pass "brand/BRAND.md (your profile)"; else
  printf "  NEW   no brand/BRAND.md yet: Claude runs the onboarding interview first\n"; fi

echo
if [ $miss -eq 0 ]; then echo "All set ($ok checks)."; else echo "$miss to fix, $ok ok."; fi
exit 0
