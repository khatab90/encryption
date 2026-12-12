/**
 * Builds the Windows installer (desktop + Start menu shortcuts, uninstaller,
 * "Apps & features" entry) from release/win-unpacked using NSIS directly.
 * Works on Windows and Linux; NSIS comes from electron-builder's download cache.
 */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const pkg = require(path.join(root, "package.json"));
const appDir = path.join(root, "release", "win-unpacked");
const outFile = path.join(root, "release", `ChaCha20-Encryption-Setup-${pkg.version}.exe`);

function findNsis() {
  const caches = [
    process.env.ELECTRON_BUILDER_CACHE,
    path.join(os.homedir(), ".cache", "electron-builder"),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "electron-builder", "Cache"),
    path.join(os.homedir(), "Library", "Caches", "electron-builder"),
  ].filter(Boolean);
  for (const cache of caches) {
    const nsisRoot = path.join(cache, "nsis");
    if (!fs.existsSync(nsisRoot)) continue;
    for (const dir of fs.readdirSync(nsisRoot).filter((d) => /^nsis-\d/.test(d)).sort().reverse()) {
      const home = path.join(nsisRoot, dir);
      const bin =
        process.platform === "win32"
          ? path.join(home, "makensis.exe")
          : path.join(home, process.platform === "darwin" ? "mac" : "linux", "makensis");
      if (fs.existsSync(bin)) return { home, bin };
    }
  }
  throw new Error("NSIS not found — run `npx electron-builder --win portable` once so electron-builder downloads it.");
}

function dirSizeKb(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    total += entry.isDirectory() ? dirSizeKb(p) * 1024 : fs.statSync(p).size;
  }
  return Math.round(total / 1024);
}

if (!fs.existsSync(appDir)) throw new Error(`Missing ${appDir} — run electron-builder --dir first.`);
const { home, bin } = findNsis();
if (process.platform !== "win32") fs.chmodSync(bin, 0o755);

const sep = "-"; // accepted by makensis on every platform
execFileSync(
  bin,
  [
    `${sep}V2`,
    `${sep}DAPP_DIR=${appDir}`,
    `${sep}DOUT_FILE=${outFile}`,
    `${sep}DVERSION=${pkg.version}`,
    `${sep}DICON=${path.join(root, "build", "icon.ico")}`,
    `${sep}DSIZE_KB=${dirSizeKb(appDir)}`,
    path.join(root, "build", "installer.nsi"),
  ],
  { stdio: "inherit", env: { ...process.env, NSISDIR: home } },
);
console.log(`  • installer ready  file=${path.relative(root, outFile)}`);
