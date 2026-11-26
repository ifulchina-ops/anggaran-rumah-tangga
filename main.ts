// Anggaran Rumah Tangga — make.fun entrypoint (program/v1).
//
// Copies the static site (app/) and its screenshots (screenshots/) into the
// output directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-frontend.ts, exactly as the bounty requires.
//
//   node main.ts            (writes to /output, or $MAKEFUN_OUTPUT_DIR)
//
// Node 22, standard library only; no network, no build step.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 3, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

function main(): void {
  const appDir = join(REPO_ROOT, "app");
  const shotsDir = join(REPO_ROOT, "screenshots");
  if (!existsSync(appDir) || !statSync(appDir).isDirectory()) fail("app/ is missing");
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) fail("screenshots/ is missing");
  const shotFiles = readdirSync(shotsDir).filter((f) => !f.startsWith("."));
  if (shotFiles.length < 3 || shotFiles.length > 4) fail(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);

  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const name of ["app", "screenshots"]) {
    const target = join(OUTPUT_DIR, name);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(REPO_ROOT, name), target, { recursive: true });
  }
  const appFiles = countFiles(join(OUTPUT_DIR, "app"));
  const shotCount = countFiles(join(OUTPUT_DIR, "screenshots"));

  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, "dossier.json"), dossier);
  const parsed = JSON.parse(readFileSync(join(OUTPUT_DIR, "dossier.json"), "utf8"));
  if (parsed.schema !== "makefun/dossier/v1") fail("dossier.json schema mismatch");
  console.log(`main.ts: ${appFiles} app files + ${shotCount} screenshots -> ${OUTPUT_DIR}/dossier.json (${dossier.length} bytes)`);
}

main();
