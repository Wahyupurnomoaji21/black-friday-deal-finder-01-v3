// DealLens entry program (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files, no build step,
// no network at run time. This program hands the site in: it copies app/ and
// screenshots/ into the output directory and writes dossier.json there with
// the vendored make.fun library, exactly as the scorer rebuilds it.
//
// Run it from anywhere; the output directory comes from MAKEFUN_OUTPUT_DIR
// (outside the grader) and defaults to /output (inside the grader):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program never removes or writes outside the output directory: on the
// grader /output is a mount point, and deleting it fails the run.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

// The scorer's caps, as the kit's starter passes them: the dossier text is
// capped, at most 4 screenshots of at most 256 KiB each, app/ at most 993
// files and 16 MiB. buildDossier refuses anything past them.
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
