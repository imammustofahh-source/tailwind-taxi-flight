// TAILWIND TAXI — hand-in program.
//
// Copies game/ and screenshots/ from this repository into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere)
// and writes dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts, held to this bounty's caps: 160 KiB of
// source text, at most 4 screenshots of 256 KiB, game/ at most 993
// entries and 48 MiB, paths at most 1,000 UTF-8 bytes.
import {
  chmodSync,
  cpSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output so both grader runs write the same bytes.
// The grader's /output is a mount point this program cannot remove or
// recreate, so clear only the entries inside it, never the directory.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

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

// The grader reads /output as another user: every directory 0755,
// every file 0644, whatever mode the copy carried over.
const makeReadable = (path: string): void => {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) {
      chmodSync(child, 0o755);
      makeReadable(child);
    } else {
      chmodSync(child, 0o644);
    }
  }
};
makeReadable(outputDir);

console.log(
  `tailwind-taxi: 16 strips, 6 planes, 48 fares — wrote game/, ` +
    `screenshots/ and dossier.json (${dossier.length} bytes) to ${outputDir}`,
);
