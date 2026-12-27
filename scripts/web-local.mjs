/**
 * Brings this copy up to date and serves the game at http://localhost:5173 (docs/web-local.md).
 *   node scripts/web-local.mjs            the latest `integracion`
 *   node scripts/web-local.mjs <branch>   a branch before it is merged
 * It only moves the copy when nobody works in it (no branch checked out, no changes, no unpushed commits); otherwise it serves it as it is.
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const branch = process.argv[2] ?? "integracion";
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

function update() {
  const unpushed = git("rev-list", "-n", "1", "HEAD", "--not", "--remotes");
  if (git("branch", "--show-current") || git("status", "--porcelain") || unpushed) {
    console.log("Esta carpeta tiene una rama o cambios sin subir: la abro tal como está, sin actualizar.");
    return;
  }
  try {
    git("fetch", "origin", branch);
    // An older branch without the launcher would delete it from this copy, and the next double click would fail.
    git("cat-file", "-e", "FETCH_HEAD:web-local.cmd");
    git("checkout", "--detach", "FETCH_HEAD");
    console.log(`Al día con ${branch}.`);
  } catch (error) {
    console.log(`No se pudo actualizar a ${branch}; abro lo que ya hay.\n${error.stderr || error.message}`);
  }
}

/** Installs the dependencies only when package-lock.json differs from the one last installed. */
function installDependencies() {
  const lock = readFileSync(path.join(root, "package-lock.json"), "utf8");
  const stamp = path.join(root, "node_modules", ".web-local-lock");
  if (existsSync(stamp) && readFileSync(stamp, "utf8") === lock) return;
  console.log("Instalando dependencias…");
  // npm is a .cmd on Windows, which Node only runs through a shell.
  const { status } = spawnSync("npm ci --no-audit --no-fund", { cwd: root, stdio: "inherit", shell: true });
  if (status !== 0) process.exit(status ?? 1);
  writeFileSync(stamp, lock);
}

update();
console.log(`Versión: ${git("log", "-1", "--format=%h · %cs · %s")}`);
installDependencies();
const vite = path.join(root, "node_modules", "vite", "bin", "vite.js");
spawn(process.execPath, [vite, "--open"], { cwd: root, stdio: "inherit" }).on("exit", (code) => process.exit(code ?? 0));
