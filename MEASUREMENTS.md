# MEASUREMENTS — Variant A: The Clockmaker's Last Key

Build date: 2026-12-07 (WIB). Bounty: best-point-and-click-game-20261206-2000, $100.
Local build only — no `makefun` command, no GitHub repo, no submission from this folder.

## Dossier (main.ts, run twice)

- Command: `MAKEFUN_OUTPUT_DIR=out1 node main.ts` then `MAKEFUN_OUTPUT_DIR=out2 node main.ts`
- `diff -r out1 out2`: **identical, no differences** (byte-identical output, both runs)
- `out/dossier.json` sha256: `e7e6e4d7799fbadf66858578c8a9d352bdc76f5a1a193af194965ccf09b658c6`
- `out/dossier.json` bytes: **556,040** (cap 1,572,864)
- Node: v24.22.1 local (grader uses Node 22; main.ts is stdlib-only, no deps)

## game/ contents

- Files: **14** (index.html + 13 modules under src/), total **64,545 bytes** (cap 993 files / 48 MiB)
- index.html: 902 bytes (cap 1 MiB)
- Modules, one clear job each: config, random, state, dialogue, inventory,
  hotspots, puzzles, scene, render, audio, input, shots, main.
- No http/https refs, no fetch, no eval, no new Function, no cookies, no service
  worker, no WebAssembly — verified by grep over game/.
- Vendor: `vendor/makefun-game.ts` copied unchanged, sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` (matches kit).
- LICENSE: MIT, `SPDX-License-Identifier: MIT` as line 1.
- `.makefun/owner.json`: `{"wallet":"DrGhZ1t1GhMFSg1xwhbHcdvR4harvATGVLySkpZLTuAn"}`

## Screenshots (1280x720 JPEG, quality 85, staged with ?shot=&seed=1)

| file | bytes | sha256 (first 16) | scene |
|---|---|---|---|
| 1-start.jpg | 83,788 | 4aa4993dfbdaf55b | title screen over the workshop, Maren + clock visible |
| 2-play.jpg | 99,012 | e151e52fe621c6d1 | mid-game, Maren walking to the clock, key+oil collected |
| 3-discovery.jpg | 97,292 | 7e0bb5266637fd5a | clock wound, pendulum swinging, "Tick… tock…" banner |
| 4-end.jpg | 85,825 | 00784bd6ce6ada09 | win screen, clock at midnight, town windows lit |

All four ≤ 256 KiB. Each shows the painted scene, Maren, labelled usable
hotspots, a dialogue line, and the inventory strip with both objects.

## Determinism

- `dev/shots.mjs 1` run twice: all four JPEGs byte-identical (same sha256).
- Seeds 7 and 42: shots render with no page/console/request errors
  (file sizes differ slightly by seed, as dust/star placement is seeded).

## Playtest (real browser, real mouse + keyboard — dev/playtest.mjs)

- **27/27 checks PASS on seed 1**; full suite also passes on seeds 7 and 42.
- Win path (talk → drawer/key → shelf/oil → clock ×5: stuck → oil → wind →
  hands → bell): **reached WIN with 292s of the 300s timer left** (~8s of play).
- Loss by missteps: 3 clock clicks with no key → LOSE screen, wrong=3.
- Loss by timeout: `?time=3`, waited 4.5s → LOSE screen, timeLeft=0.
- Restart: click on win screen restarts; Enter on lose screen restarts.
- Keyboard: Tab cycles hotspots (selected=drawer after 2 Tabs), Enter uses the
  selected hotspot, I opens/closes inventory detail, Esc pauses/resumes.
- Hover: moving over the clock sets hovered=clock and canvas cursor=pointer.
- Errors during all runs: **0 page errors, 0 console errors, 0 failed requests.**

## Honest weaknesses

- The art is flat code-drawn shapes, not a painterly style: no gradients on the
  characters, simple faces. It reads clearly at 1280x720 and when shrunk, but it
  will not out-paint a hand-drawn entry.
- The puzzle chain is short (talk → key → stuck → oil → wind → hands → bell)
  and strictly linear; there is no branching, no red herring, and the music box
  and cat are flavour only. Depth is the thinnest criterion.
- The 5-minute timer is generous: a competent player wins in under a minute,
  so the timeout loss is rarely felt. The misstep loss is the real pressure.
- Sound is WebAudio bleeps only (no music loop, no recorded audio).
- Maren walks at a fixed speed and the walk is the only pacing; there is no
  run/double-click-to-teleport.
- The title panel covers the window and drawer on the cover shot; the cover
  shows Maren and the clock, but not every hotspot (the play shot shows them all).
