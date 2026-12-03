#!/usr/bin/env node
// Transcribe a video or WAV into word-level timestamps with whisper.cpp.
//
// Usage (run from the project root):
//   node "$SKILL/scripts/transcribe.mjs" <input.mp4|.mov|.wav> [output.json] [--model small] [--lang en]
//
// Finds whisper.cpp in this order:
//   binary: $WHISPER_CLI, then bin/whisper.cpp/build/bin/whisper-cli(.exe) (a
//           local build, or the Windows release files put there), then
//           `whisper-cli` on the PATH (Mac: brew install whisper-cpp)
//   model:  $WHISPER_MODEL, then bin/whisper.cpp/models/ggml-<model>.bin, then
//           models/ggml-<model>.bin, then ~/.whisper/ggml-<model>.bin
// Default model is base.en (English). Other languages: --model small --lang es
// (the small model is multilingual; base.en is English only).
//
// Output: [{ text, startMs, endMs }], one entry per word. With no output path
// it writes <input>.words.json next to the input.

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { homedir, tmpdir } from "node:os";

const ROOT = process.cwd();
const fail = (msg) => { console.error(`\nx ${msg}\n`); process.exit(1); };

const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const modelName = flag("--model", "base.en");
const lang = flag("--lang", modelName.endsWith(".en") ? "en" : "auto");
const [inputArg, outArg] = args;
if (!inputArg) fail("Usage: node transcribe.mjs <input> [output.json] [--model small] [--lang en]");
const inputPath = resolve(inputArg);
if (!existsSync(inputPath)) fail(`Input not found: ${inputPath}`);
const outputPath = outArg ? resolve(outArg) : join(dirname(inputPath), `${basename(inputPath, extname(inputPath))}.words.json`);

const WIN = process.platform === "win32";
const onPath = (bin) => { try { return execFileSync(WIN ? "where" : "which", [bin], { encoding: "utf8" }).split(/\r?\n/)[0].trim() || null; } catch { return null; } };
const firstExisting = (list) => list.find((p) => p && existsSync(p)) || null;

const local = join(ROOT, "bin/whisper.cpp/build/bin/whisper-cli");
const WHISPER = firstExisting([process.env.WHISPER_CLI, local, local + ".exe", join(ROOT, "bin/whisper.cpp/build/bin/Release/whisper-cli.exe")]) || onPath("whisper-cli");
if (!WHISPER) fail("whisper-cli not found. Mac: brew install whisper-cpp. Windows: the release files in bin/whisper.cpp/build/bin/. See references/setup.md.");
const file = `ggml-${modelName}.bin`;
const MODEL = firstExisting([process.env.WHISPER_MODEL, join(ROOT, "bin/whisper.cpp/models", file), join(ROOT, "models", file), join(homedir(), ".whisper", file)]);
if (!MODEL) fail(`Model ${file} not found. Download it into models/ (references/setup.md) or set WHISPER_MODEL.`);

const work = mkdtempSync(join(tmpdir(), "transcribe-"));
const wav = join(work, "audio.wav");
const outBase = join(work, "out");
try {
  console.log("> Extracting 16 kHz mono audio...");
  try {
    execFileSync("ffmpeg", ["-v", "error", "-i", inputPath, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", "-y", wav], { stdio: ["ignore", "ignore", "inherit"] });
  } catch { fail("ffmpeg could not extract the audio. Is ffmpeg installed, and does the file have sound?"); }

  console.log(`> Transcribing with whisper.cpp (${modelName}, ${lang})...`);
  try {
    // one word per segment (-ml 1 -sow) gives a millisecond offset per word
    execFileSync(WHISPER, ["-m", MODEL, "-f", wav, "-l", lang, "-ml", "1", "-sow", "-oj", "-of", outBase, "--no-prints"], { stdio: ["ignore", "inherit", "inherit"] });
  } catch { fail("whisper.cpp failed. See the output above."); }

  const raw = JSON.parse(readFileSync(`${outBase}.json`, "utf8"));
  const words = (Array.isArray(raw.transcription) ? raw.transcription : [])
    .map((s) => ({ text: String(s.text ?? "").trim(), startMs: Number(s.offsets?.from ?? 0), endMs: Number(s.offsets?.to ?? 0) }))
    .filter((w) => w.text.length > 0);
  writeFileSync(outputPath, JSON.stringify(words, null, 2) + "\n");
  const last = words.length ? words[words.length - 1].endMs : 0;
  console.log(`\nDone: ${words.length} words, ${(last / 1000).toFixed(1)} s -> ${outputPath}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
