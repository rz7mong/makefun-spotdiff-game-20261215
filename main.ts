// TWIN HARBOR — build entry. Copies game/ and screenshots/ into the output
// directory and writes dossier.json with the kit's buildDossier.
// Node standard library only; runs as-is under `node main.ts`.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

// Create the output directory if needed, then clear ONLY its contents —
// the directory itself is never removed.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

for (const part of ['game', 'screenshots']) {
  const source = join(repoRoot, part);
  if (existsSync(source)) {
    cpSync(source, join(outputDir, part), { recursive: true });
  }
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('TWIN HARBOR dossier written to ' + join(outputDir, 'dossier.json'));
