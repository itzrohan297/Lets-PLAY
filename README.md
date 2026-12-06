# FLUXLOCK — Control the current. Control the game.
**Two modes:** Simple Mode (default: no current, move one piece, walk into an enemy to push it) and Classic Mode (global current + steering tokens).

A 5×5 two-player strategy game: move a piece, then a global **current** pushes every piece. Hold 2 of 3 energy points at the end of a round to win. Vanilla HTML/CSS/JS, fully offline, no libraries.

**Repository:** _not yet pushed (no GitHub credentials were available when this was built)_ · **Live demo:** _not deployed yet_ — see "Deploy" below.

## Rules
Board 5×5; Orange (A1, E1) vs Cyan (A5, E5); energy points B3, C3, D3. Move one piece one cell orthogonally into an empty cell, optionally spend one of your 2 steering tokens (rotate YOUR pulse 90° CW/CCW), then every piece slides one cell in the pulse direction unless blocked by a wall or a piece that was there before the pulse. After both turns of a round, 2+ energy points wins; otherwise the scheduled current rotates E→S→W→N and the starter alternates. After round 12 most points wins, tie = draw.

## Features
Human vs AI (Easy/Medium/Hard), local two-player, Hint, Why This Move?, best-of-three, daily challenge (seeded by local date, 180°-symmetric start), 6 achievements, statistics/history in localStorage, tutorial with engine-backed practice, in-browser test runner.

## AI
Iterative-deepening **minimax with alpha-beta pruning**; each node is a full turn (move + steering + pulse) via the same `FL.step` as human play. Moves are ordered by static evaluation. A **transposition table** (Map) caches values keyed by pieces, tokens, current, active player, turn, round and remaining depth, with exact/lower/upper bound flags; it is tested to give identical root scores to a no-cache search. Evaluation: energy-point control, ≥2-points bonus, distance to free points, token difference. Difficulty changes only search depth/time and a 30% top-3 choice on Easy — never rules.

## Run / test
Open `index.html` (no server needed). Tests: `node tests.js` (or menu → Developer Tests). Balance sims: `node sim.js [hardGames]` (seeded, writes `balance-results.txt`).

## Structure
`index.html style.css engine.js ai.js game.js tutorial.js storage.js tests.js sim.js .github/workflows/pages.yml`

## Deploy (GitHub Pages)
Push to `main`, then Settings → Pages → Source: **GitHub Actions**. The workflow runs the tests, then deploys. All paths are relative.

## Balance findings (seeded, see `balance-results.txt`)
Random play is **not** symmetric: with starting current EAST Orange wins ~36% vs Cyan ~29%, and the result barely depends on who starts round 1 (Cyan starting: 40%/25%), so the edge is not a simple first-move effect. It depends strongly on the starting current (SOUTH favours Orange ~42/24, WEST favours Cyan ~26/40). Self-play samples are small. No fairness claim is made; no rules were changed.

## Known limitations
Hard self-play sample is tiny; headless-Chromium smoke tests only (no real-device testing); daily challenge uses the device's local date; best-of-three and achievements track the human as Orange vs AI.

## Simple Mode (added later)
No current or tokens. Move one piece one step; moving into an enemy piece pushes it one cell if the cell behind is free. Win by holding 2 of 3 energy points at round end. Random-play sim (2000 games each): ~20
## Simple Mode (added later)
No current or tokens. Move one piece one step; moving into an enemy piece pushes it one cell if the cell behind is free. Win by holding 2 of 3 energy points at round end. Random-play sim (2000 games each): about 20% / 20% / 60% Orange / Cyan / draw, whoever starts. AI self-play (60 games, Medium v Medium) favoured Cyan 7/31/22, a second-mover edge under AI that is not fixed.
