#!/usr/bin/env node
import { execFileSync } from "node:child_process";

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Usage: verify_images.mjs <image...>");
  process.exit(2);
}

for (const file of files) {
  const output = execFileSync("identify", ["-format", "%f %wx%h %[channels]\\n", file], {
    encoding: "utf8",
  });
  process.stdout.write(output);
}
