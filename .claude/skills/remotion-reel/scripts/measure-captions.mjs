// Measure caption widths in the real caption font, so no chunk runs into
// Instagram's right-hand buttons (references/captions.md, MAX_W).
//
//   node measure-captions.mjs in.json out.json [--font Inter --weight 800 --size 78 --spacing -2 --stroke 10]
//
// in.json: an array of strings. out.json: {string: width_px}, the drawn width
// at 1080 wide including the outline (the stroke adds its width once). Uses
// headless Chrome (Remotion's chrome-headless-shell, else Google Chrome) with
// --dump-dom: the page loads the font from Google Fonts, measures every string
// with canvas once the font is ready, and writes the result into the DOM.
import { readFileSync, writeFileSync, existsSync, mkdtempSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";

const [input, output, ...rest] = process.argv.slice(2);
if (!input || !output) {
  console.error("usage: node measure-captions.mjs in.json out.json [--font Inter --weight 800 --size 78 --spacing -2 --stroke 10]");
  process.exit(1);
}
const opt = { font: "Inter", weight: "800", size: "78", spacing: "-2", stroke: "10" };
for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, "")] = rest[i + 1];
const strings = JSON.parse(readFileSync(input, "utf8"));

// Remotion's own headless Chrome (any platform it downloaded), then installed Chrome
const shellRoot = join(process.cwd(), "node_modules/.remotion/chrome-headless-shell");
const shells = existsSync(shellRoot)
  ? readdirSync(shellRoot).flatMap((plat) => {
      const dir = join(shellRoot, plat);
      return statSync(dir).isDirectory() ? readdirSync(dir).map((sub) => join(dir, sub, process.platform === "win32" ? "chrome-headless-shell.exe" : "chrome-headless-shell")) : [];
    })
  : [];
const chromes = [
  process.env.CHROME,
  ...shells,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].filter(Boolean);
const chrome = chromes.find((c) => existsSync(c));
if (!chrome) {
  console.error("no Chrome found: run from the project root after one Remotion render (it downloads its own), install Google Chrome, or set CHROME");
  process.exit(1);
}

const family = opt.font.replace(/ /g, "+");
const page = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${family}:wght@${opt.weight}&display=block">
</head><body><span style="font-family:'${opt.font}';font-weight:${opt.weight}">x</span><script>
(async () => {
  await document.fonts.load("${opt.weight} ${opt.size}px '${opt.font}'");
  await document.fonts.ready;
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = "${opt.weight} ${opt.size}px '${opt.font}'";
  ctx.letterSpacing = "${opt.spacing}px";
  const out = {};
  for (const s of ${JSON.stringify(strings)}) out[s] = Math.ceil(ctx.measureText(s).width + ${Number(opt.stroke)});
  document.body.textContent = "RESULT" + JSON.stringify(out) + "END";
})();
</script></body></html>`;
const dir = mkdtempSync(join(tmpdir(), "measure-captions-"));
const file = join(dir, "page.html");
writeFileSync(file, page);
const dom = execFileSync(chrome, ["--headless", "--disable-gpu", "--virtual-time-budget=15000", "--dump-dom", `file://${file}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const m = /RESULT(.*)END/s.exec(dom);
if (!m) {
  console.error("Chrome did not finish measuring (font not loaded?)");
  process.exit(1);
}
writeFileSync(output, m[1]);
console.log(`measured ${strings.length} captions`);
