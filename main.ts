// TAILWIND TAXI — hand-in program.
//
// Copies game/ and screenshots/ from this repository into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere)
// and writes dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts, held to this bounty's caps: 160 KiB of
// source text, at most 4 screenshots of 256 KiB, game/ at most 993
// entries and 48 MiB, paths at most 1,000 UTF-8 bytes.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output so both grader runs write the same bytes.
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), {
  recursive: true,
});

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1_000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(
  `tailwind-taxi: 16 strips, 6 planes, 48 fares — wrote game/, ` +
    `screenshots/ and dossier.json (${dossier.length} bytes) to ${outputDir}`,
);
