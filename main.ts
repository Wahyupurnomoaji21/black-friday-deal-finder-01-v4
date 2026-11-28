// BargainBeacon entry program (Node 22+, standard library only).
//
// The site is plain static files under app/ next to this file — no build
// step, no network at run time. This program is the handoff: it copies
// app/ and screenshots/ into the output directory and writes dossier.json
// there with the kit's vendored make.fun library, exactly as the scorer
// rebuilds the entry.
//
// Paths are built from import.meta.url, never from the working directory:
// the grader runs this program from elsewhere, so a relative path would
// fail with ENOENT. The output directory comes from MAKEFUN_OUTPUT_DIR
// and defaults to /output (the grader's mount). The program never deletes
// the output directory itself: on the grader /output is a mount point.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const siteDir = join(root, "app");
const shotsDir = join(root, "screenshots");

function countFiles(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

mkdirSync(out, { recursive: true });
cpSync(siteDir, join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, "screenshots"), { recursive: true });
}

const siteFiles = countFiles(siteDir);
const shotFiles = existsSync(shotsDir) ? readdirSync(shotsDir).length : 0;
console.log(`BargainBeacon: copied ${siteFiles} site files and ${shotFiles} screenshots to ${out}`);

// The scorer's caps, as the kit's starter passes them: the dossier text is
// capped, at most 4 screenshots of at most 256 KiB each, app/ at most 993
// files and 16 MiB. buildDossier refuses anything past them.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
console.log("BargainBeacon: dossier.json written");
