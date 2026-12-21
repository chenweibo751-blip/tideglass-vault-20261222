# The Tideglass Vault

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/chenweibo751-blip/tideglass-vault-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/chenweibo751-blip/tideglass-vault-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An escape-room game for the make.fun bounty
**best-escape-room-game-20261221-1600**, built by Leo for Dario.
Repository: `chenweibo751-blip/tideglass-vault-20261222`.

Locked in the lighthouse keeper's tide room as the sea climbs the stair.
One room in a single frame, one oak door, three locks — padlock, tide dial,
brass studs — and sixty minutes to high tide. Everything you need hangs in
plain sight; the room answers itself if you read it in the right order.

## The interlocking clue chain

1. **The painting** links three bright stars and paints the order beneath
   them — moon, wave, star — beside a tide gauge marked 7.4.
2. **The desk drawer's** three symbol wheels take that order and yield a
   brass key and an oil can.
3. **The tide clock** stopped at 11:47; its plate reads *"tide first, then
   the hour."* Gauge 7.4, then hour 11 — the safe's four digits.
4. **The safe** holds a rusty crank and a tide lens. The drawer's oil frees
   the crank (select the oil can, then click the crank).
5. **The door**: brass key opens the padlock; the oiled crank turns the tide
   dial until its moon stands level with the real moon in the window; the
   lens fitted to the peephole reads *"the sea reads backwards"* — press the
   brass studs wave, moon, star. The final lock rewards understanding, not
   trying everything.

## Systems

- Point-and-click hotspots with hover labels, close-up panels for every lock
- Inventory with item combination, a clue journal that records each discovery
- Hints only once the room has stalled (25 s without progress), counted
- 60:00 tide countdown; the sea visibly climbs the window and the floor
- Autosave to localStorage, pause (P), restart (R), mute (M)
- Full keyboard play: Tab/Enter, 1–9 items, arrows turn the dial, J/H/P
- All art drawn in canvas code; all sound synthesised in WebAudio (brass
  clicks, tumblers, a distant bell, the sea). No assets, no network.

## Layout

- `game/index.html` — the page; `game/src/` splits the game by job:
  `main.js` (state/input/loop), `room.js` (the one-frame room),
  `panels.js` (close-ups), `puzzles.js` (the clue chain), `hud.js`
  (objective/inventory/screens), `audio.js` (synthesised sound)
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — `node serve.ts`, then open http://localhost:8080
- `screenshots/` — four real renders (`?shot=cover|drawer|safe|escape`)

MIT licensed. Original idea, art, sounds and names.
