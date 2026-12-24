// Lantern Vale hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ folders into the output
// directory and writes dossier.json there with the vendored make.fun library,
// so the judge receives the static game plus its screenshot dossier.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer caps for this competition: dossier text, screenshot count and
// size, and the game/ tree limits. Passing them makes buildDossier refuse
// locally anything the grader would refuse later.
const lanternValeCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyHandInFolders(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeJudgeDossier(): boolean {
  try {
    const dossierText = buildDossier(outputDir, lanternValeCaps);
    writeFileSync(join(outputDir, 'dossier.json'), dossierText);
    return true;
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error('Fix the named cap (screenshot size/count or game/ limits) and run again.');
    process.exitCode = 1;
    return false;
  }
}

copyHandInFolders();
if (writeJudgeDossier()) {
  console.log(`Lantern Vale handed in: game/, screenshots/ and dossier.json written to ${outputDir}`);
}
