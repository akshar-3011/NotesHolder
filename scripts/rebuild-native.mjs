#!/usr/bin/env node

/**
 * Rebuild better-sqlite3 native module for Electron.
 *
 * Workaround for node-gyp failing when the project path contains spaces.
 * Downloads prebuilt binaries from the better-sqlite3 GitHub releases.
 */

import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

// Get installed Electron version
const electronVersion = execSync("npx electron --version", { cwd: projectRoot })
  .toString()
  .trim()
  .replace(/^v/, "");

console.log(`Electron version: ${electronVersion}`);

const bsqliteDir = path.join(projectRoot, "node_modules", "better-sqlite3");

// Use a temp dir without spaces
const tmpDir = path.join("/tmp", "ks-native-rebuild");
const tmpModDir = path.join(tmpDir, "better-sqlite3");

if (fs.existsSync(tmpDir)) {
  fs.rmSync(tmpDir, { recursive: true });
}
fs.mkdirSync(tmpDir, { recursive: true });

// Copy the module to temp
execSync(`cp -R "${bsqliteDir}" "${tmpDir}/"`);

// Download prebuilt binary
const arch = process.arch; // arm64 or x64
console.log(`Downloading prebuilt binary for electron ${electronVersion} (${arch})...`);

try {
  execSync(
    `npx --yes prebuild-install --runtime electron --target ${electronVersion} --arch ${arch} --tag-prefix v --verbose`,
    { cwd: tmpModDir, stdio: "inherit" }
  );
} catch {
  console.error("Failed to download prebuilt binary. Attempting source build...");
  execSync(
    `npx --yes node-gyp rebuild --target=${electronVersion} --arch=${arch} --dist-url=https://electronjs.org/headers`,
    { cwd: tmpModDir, stdio: "inherit" }
  );
}

// Copy the built .node file back
const builtNode = path.join(tmpModDir, "build", "Release", "better_sqlite3.node");
const targetNode = path.join(bsqliteDir, "build", "Release", "better_sqlite3.node");

if (fs.existsSync(builtNode)) {
  fs.copyFileSync(builtNode, targetNode);
  console.log("✓ Native module rebuilt for Electron successfully");
} else {
  console.error("✗ Built binary not found at:", builtNode);
  process.exit(1);
}

// Cleanup
fs.rmSync(tmpDir, { recursive: true });
