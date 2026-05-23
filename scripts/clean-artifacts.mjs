import { existsSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const projectRoot = path.resolve(process.cwd());
const removableNames = [".next", "tsconfig.tsbuildinfo"];
const malformedDirPattern = /^C.*DJTU DATE$/;

function removeTarget(target) {
  if (process.platform !== "win32") {
    rmSync(target, { recursive: true, force: true });
    return;
  }

  const result = spawnSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-Command",
      `if (Test-Path -LiteralPath '${target.replace(/'/g, "''")}') { Remove-Item -LiteralPath '${target.replace(/'/g, "''")}' -Recurse -Force -ErrorAction Stop }`,
    ],
    { stdio: "inherit" },
  );

  if (result.status !== 0) {
    throw new Error(`Failed to remove ${target}`);
  }
}

for (const name of removableNames) {
  const target = path.join(projectRoot, name);
  if (!existsSync(target)) {
    continue;
  }

  removeTarget(target);
  console.log(`Removed ${name}`);
}

for (const entry of readdirSync(projectRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) {
    continue;
  }

  if (!malformedDirPattern.test(entry.name) || entry.name === path.basename(projectRoot)) {
    continue;
  }

  const target = path.join(projectRoot, entry.name);
  removeTarget(target);
  console.log(`Removed ${entry.name}`);
}
