import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Cloud session: use the preinstalled Chromium (it trusts the network proxy's certificate;
// Remotion's own browser download is blocked). Ignored where the path does not exist.
import { existsSync } from "fs";
const CHROMIUM = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
if (existsSync(CHROMIUM)) {
  Config.setBrowserExecutable(CHROMIUM);
  Config.setChromeMode("chrome-for-testing");
}
