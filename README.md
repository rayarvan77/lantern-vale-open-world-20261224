# Lantern Vale — an open-world festival errand

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/rayarvan77/lantern-vale-open-world-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/rayarvan77/lantern-vale-open-world-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Built for the [make.fun](https://make.fun) bounty
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).

## The game

You are Wisp, the festival runner of Lantern Vale. Dusk is coming, the first
star is on its way, and five errands stand between the valley and its lantern
lighting. Cross one continuous open world — 3200 × 2400 units of meadow,
pinewood, river and rooftops — on foot or behind the wheel of the moss-cart,
following the golden route dots from landmark to landmark.

Ten named places anchor the map: Emberwick Town with its market stalls and
clock tower, Windmill Hill, the Ember Shrine, Pilgrim Arch, Tern Bridge over
the River Tern, the Lantern Lighthouse sweeping its beam, Reed Harbor with
bobbing sailboats, Sunpetal Farm, Pinewood Camp and Mirror Lake. Villagers
wander their home streets with names over their heads, sheep graze by the
farm, birds cross the evening sky and fireflies rise as the light fades.

## The five tasks

1. **The Festival Errand** — talk to Mayor Mira in Emberwick square.
2. **Shards in the Pinewood** — gather five glowing lantern shards.
3. **Oil for the Lighthouse** — drive east over Tern Bridge to Old Fen.
4. **Light the Ember Shrine** — carry the ember north-west to the braziers.
5. **Home for the Lighting** — return to the festival stage before the star.

Festival coins line the roads for drivers who like a detour, and the satchel
tracks shards, oil can, ember and the festival ribbon you earn at the end.

## Controls

| Input | Action |
| --- | --- |
| W A S D / arrow keys | Walk, or drive and steer the moss-cart |
| Mouse click | Walk to a spot, or steer the cart toward it |
| Shift | Sprint (watch the stamina bar) |
| E | Talk to villagers, hand over the oil, light the shrine |
| F | Ride the moss-cart / step out |
| Space | Cart brake |
| M | Open the parchment map of the whole vale |
| P | Pause · R restart |

The HUD keeps the current task, a compass ribbon with the objective diamond
and distance, hearts, stamina, satchel and a live minimap on screen; the
full map draws the planned route through every landmark on the way.

## Running it

The game is static files under `game/` with no build step, no libraries and
no network requests — every tree, rooftop, boat and lantern is drawn in
canvas code, and every sound is a WebAudio oscillator. Serve the folder with
any static server and open it in a desktop browser:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

Screenshot poses used for `screenshots/` are built in as `?shot=cover`,
`?shot=route`, `?shot=landmark` and `?shot=map` — real game states rendered
by the same code a player runs.

## Handing it in

`main.ts` at the repository root (Node 22, standard library only) copies
`game/` and `screenshots/` to `/output` — or `MAKEFUN_OUTPUT_DIR` outside
the grader — and writes `dossier.json` with `buildDossier` from the vendored
`vendor/makefun-game.ts`, exactly as the kit requires:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/src/world.js` — the hand-placed valley: landmarks, roads, river,
  houses, seeded forests and collision.
- `game/src/quests.js` — the five-task chain and its map routes.
- `game/src/render.js` — golden-hour canvas art for the whole world.
- `game/src/hud.js` — quest panel, compass, satchel, minimap, parchment map.
- `game/src/audio.js` — synthesized chimes, fanfare and the cart hum.
- `game/src/main.js` — game state, input, driving, tasks and shot poses.

## License

MIT — see `LICENSE`.
