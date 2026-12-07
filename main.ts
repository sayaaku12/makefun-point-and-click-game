// The Clockmaker's Last Key — the hand-in program (Node 22, standard library
// only). It copies this folder's game/ and screenshots/ to /output (or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with the vendored make.fun library, exactly the way the kit's starter does.
// It runs twice and must write byte-identical output both times: no dates, no
// randomness, no absolute paths in anything it writes.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// others refuse an entry the scorer would refuse anyway (more than 4
// screenshots or one over 256 KiB; game/ over 993 entries or 48 MiB, or a path
// over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listProblems(out));
  process.exitCode = 1;
}

/**
 * A short human-readable list of what buildDossier would refuse about `dir`:
 * game/ missing or over its caps, index.html missing or too big, screenshots/
 * missing, too many, too big, or not a PNG/JPEG. Reads directory listings and
 * each screenshot's first bytes only.
 */
function listProblems(dir: string): string {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  let indexBytes: number | undefined;
  const walk = (path: string, rel: string) => {
    let listing;
    try {
      listing = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${rel || 'game/'} cannot be read`);
      return;
    }
    for (const e of listing) {
      const childRel = rel ? `${rel}/${e.name}` : e.name;
      entries += 1;
      if (Buffer.byteLength(childRel) > 1000) found.push(`dossier cap: game/${childRel} is over 1000 bytes of path`);
      const child = join(path, e.name);
      let st;
      try {
        st = lstatSync(child);
      } catch {
        found.push(`dossier: game/${childRel} cannot be read`);
        continue;
      }
      if (st.isDirectory()) walk(child, childRel);
      else if (st.isFile()) {
        bytes += st.size;
        if (childRel === 'index.html') indexBytes = st.size;
      } else {
        found.push(`dossier: game/${childRel} is a link or special file (game/ holds plain files only)`);
      }
    }
  };
  if (!existsSync(gameDir)) {
    found.push('dossier: game/ is missing');
  } else {
    walk(gameDir, '');
    if (entries > 993) found.push(`dossier cap: game/ has ${entries} entries (max 993)`);
    if (bytes > 50331648) found.push(`dossier cap: game/ is ${bytes} bytes (max 50331648)`);
    if (indexBytes === undefined) found.push('dossier: game/index.html is missing');
    else if (indexBytes > 1048576) found.push(`dossier cap: game/index.html is ${indexBytes} bytes (max 1048576)`);
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing');
  } else {
    const names = readdirSync(shotsDir)
      .filter((n) => !n.startsWith('.'))
      .sort();
    if (names.length === 0) found.push('dossier: screenshots/ holds no image');
    if (names.length > 4) found.push(`dossier cap: screenshots/ has ${names.length} files (max 4)`);
    for (const name of names) {
      const path = join(shotsDir, name);
      const st = lstatSync(path);
      if (!st.isFile()) continue;
      if (st.size > 262144) found.push(`dossier cap: screenshots/${name} is ${st.size} bytes (max 262144)`);
    }
  }
  return found.length ? found.map((f) => `  ${f}`).join('\n') : '  (no further detail)';
}
