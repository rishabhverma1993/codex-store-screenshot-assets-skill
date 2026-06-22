#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

function usage() {
  console.error(`Usage:
  render_iphone_transparent.mjs --source <screenshot> --frame-source <png> --output <png> [options]

Options:
  --crop WxH+X+Y                 Crop applied to the source screenshot.
  --screen-bg #F7FAFC            Background used when extending the screen crop.
  --output-size WxH              Transparent output canvas. Default: 1290x2796.
  --frame-crop WxH+X+Y           Crop applied to the supplied frame asset. Default: 568x1262+142+541.
  --frame-size WxH!              Size for the cropped frame. Default: 1258x2796!.
  --frame-geometry +X+Y          Frame position on the output canvas. Default: +16+0.
  --screen-geometry WxH+X+Y      Screen size and position inside the frame. Default: 1095x2435+98+219.
  --screen-radius PX             CSS border radius for the inserted screen. Default: 64.
  --mask-roundrect "X1,Y1 X2,Y2 RX,RY"
                                  Transparent output mask. Default: "14,0 1276,2795 150,150".
  --chrome <path>                Chrome/Chromium executable. Defaults to CHROME_BIN or common installs.

By default, outputs a 1290x2796 transparent PNG with the supplied iPhone frame and screenshot inside.
Dependencies: ImageMagick's magick and identify commands, plus Chrome or Chromium for the HTML render pass.`);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key.startsWith("--")) continue;
    args[key.slice(2)] = argv[i + 1];
    i += 1;
  }
  return args;
}

function run(command, args) {
  execFileSync(command, args, { stdio: "inherit" });
}

function commandExists(command) {
  try {
    execFileSync("which", [command], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function findChrome(explicitPath) {
  if (explicitPath) return explicitPath;
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;

  const commandCandidates = ["google-chrome", "chromium", "chromium-browser"];
  for (const command of commandCandidates) {
    if (commandExists(command)) return command;
  }

  const pathCandidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  for (const path of pathCandidates) {
    if (existsSync(path)) return path;
  }

  console.error("Could not find Chrome or Chromium. Pass --chrome <path> or set CHROME_BIN.");
  process.exit(2);
}

function readIdentify(path) {
  return execFileSync("identify", ["-format", "%w %h", path], { encoding: "utf8" }).trim().split(/\s+/).map(Number);
}

function dataUri(path) {
  return `data:image/png;base64,${readFileSync(path).toString("base64")}`;
}

function defaultCrop(width, height) {
  if (width === 1080 && height === 2340) return "1080x2100+0+118";
  if (width === 1179 && height === 2556) return "1179x2376+0+180";
  if (width === 720 && height === 1600) return "720x1512+0+88";
  return `${width}x${height}+0+0`;
}

function parseSize(size) {
  const match = size.match(/^(\d+)x(\d+)$/);
  if (!match) {
    console.error(`Invalid size "${size}". Expected WIDTHxHEIGHT.`);
    process.exit(2);
  }
  return { width: Number(match[1]), height: Number(match[2]) };
}

function parseGeometry(geometry) {
  const match = geometry.match(/^(\d+)x(\d+)\+(-?\d+)\+(-?\d+)$/);
  if (!match) {
    console.error(`Invalid geometry "${geometry}". Expected WIDTHxHEIGHT+X+Y.`);
    process.exit(2);
  }
  return {
    width: Number(match[1]),
    height: Number(match[2]),
    x: Number(match[3]),
    y: Number(match[4]),
  };
}

function parsePosition(position) {
  const match = position.match(/^\+(-?\d+)\+(-?\d+)$/);
  if (!match) {
    console.error(`Invalid position "${position}". Expected +X+Y.`);
    process.exit(2);
  }
  return { x: Number(match[1]), y: Number(match[2]) };
}

const args = parseArgs(process.argv.slice(2));
if (!args.source || !args.output || !args["frame-source"]) {
  usage();
  process.exit(2);
}

const source = resolve(args.source);
const output = resolve(args.output);
const frameSource = resolve(args["frame-source"]);
const screenBg = args["screen-bg"] ?? "#F7FAFC";
const chrome = findChrome(args.chrome);
const outputSize = args["output-size"] ?? "1290x2796";
const { width: outputW, height: outputH } = parseSize(outputSize);
const frameCrop = args["frame-crop"] ?? "568x1262+142+541";
const frameSize = args["frame-size"] ?? "1258x2796!";
const frameGeometry = parsePosition(args["frame-geometry"] ?? "+16+0");
const frameDimensions = parseSize(frameSize.replace("!", ""));
const screenGeometry = parseGeometry(args["screen-geometry"] ?? "1095x2435+98+219");
const screenRadius = Number(args["screen-radius"] ?? 64);
const maskRoundrect = args["mask-roundrect"] ?? "14,0 1276,2795 150,150";
const tmpDir = resolve(dirname(output), `.tmp-${Date.now()}-iphone-frame`);
mkdirSync(dirname(output), { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const [sourceW, sourceH] = readIdentify(source);
const crop = args.crop ?? defaultCrop(sourceW, sourceH);
const frame = resolve(tmpDir, "iphone-frame.png");
const screen = resolve(tmpDir, "screen.png");
const htmlPath = resolve(tmpDir, "render.html");
const rawPath = resolve(tmpDir, "raw.png");

run("magick", [
  frameSource,
  "-crop",
  frameCrop,
  "+repage",
  "-resize",
  frameSize,
  frame,
]);

run("magick", [
  source,
  "-auto-orient",
  "-crop",
  crop,
  "+repage",
  "-background",
  screenBg,
  "-gravity",
  "north",
  "-extent",
  `${crop.split("x")[0]}x${Math.round(Number(crop.match(/x(\\d+)/)?.[1] ?? sourceH) * 1.1)}`,
  screen,
]);

writeFileSync(htmlPath, `<!doctype html>
<html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{width:${outputW}px;height:${outputH}px;margin:0;overflow:hidden;background:#F7FBFE}
.canvas{position:relative;width:${outputW}px;height:${outputH}px;overflow:hidden;background:#F7FBFE}
.frame{position:absolute;left:${frameGeometry.x}px;top:${frameGeometry.y}px;width:${frameDimensions.width}px;height:${frameDimensions.height}px;object-fit:fill;z-index:1}
.screen{position:absolute;left:${screenGeometry.x}px;top:${screenGeometry.y}px;width:${screenGeometry.width}px;height:${screenGeometry.height}px;object-fit:fill;border-radius:${screenRadius}px;z-index:2}
</style></head><body><main class="canvas">
<img class="frame" src="${dataUri(frame)}" alt="">
<img class="screen" src="${dataUri(screen)}" alt="">
</main></body></html>`);

run(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  `--window-size=${outputW},${outputH}`,
  `--screenshot=${rawPath}`,
  pathToFileURL(htmlPath).href,
]);

run("magick", [
  rawPath,
  "(",
  "-size",
  outputSize,
  "xc:none",
  "-fill",
  "white",
  "-draw",
  `roundrectangle ${maskRoundrect}`,
  ")",
  "-alpha",
  "off",
  "-compose",
  "CopyOpacity",
  "-composite",
  output,
]);

run("identify", ["-format", "%f %wx%h %[channels]\\n", output]);
