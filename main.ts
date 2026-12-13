// LANTERN TIDE — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with buildDossier from the vendored make.fun library.
// Node 22 standard library only; deterministic: two runs write identical bytes.
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a directory tree in sorted order so the output is stable run to run.
// mkdirSync only: the grader mounts the output dir, so it is never removed.
function copyTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  const entries = readdirSync(fromDir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) copyFileSync(from, to);
  }
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(repoRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});

// The gate caps dossier.json at 1.5 MiB; fail loudly here rather than hand
// in an entry the scorer would refuse.
const DOSSIER_LIMIT = Math.floor(1.5 * 1024 * 1024);
if (dossier.length > DOSSIER_LIMIT) {
  throw new Error(`dossier.json is ${dossier.length} bytes, over the 1.5 MiB gate limit`);
}
writeFileSync(join(outputDir, 'dossier.json'), dossier);

const shotCount = readdirSync(join(repoRoot, 'screenshots')).filter((n) => !n.startsWith('.')).length;
console.log(
  `LANTERN TIDE handed in: game/, ${shotCount} screenshots, ` +
  `dossier.json (${dossier.length} of ${DOSSIER_LIMIT} bytes) -> ${outputDir}`,
);
