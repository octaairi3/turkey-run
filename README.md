# Turkey Run: Escape the Farm

A make.fun entry for **turkey-run-game-01** — "Make the best turkey escape game".

Thanksgiving is coming and the farmer is hungry. Play a turkey fleeing
across the farmyard, through the barn and into the kitchen, and reach the
woods 1500 m away before the farmer catches you.

## How to play

- **SPACE / ↑ / W** — jump
- **↓ / S** — duck, and hide in a bush to make the farmer lose your trail
- **← / → (or A / D)** — slow down / hurry
- **R** — restart after being caught or escaping
- **M** — mute

Jump the fences, hay bales and ovens; dodge the falling carving knives;
grab corn (+10), pumpkins (+25) and golden feathers (+50). You have 3
lives — every hit costs one and lets the farmer close in. When he is right
behind you, run!

## Screens

Title screen, a run in play with a HUD (score, distance, lives, stage and
a farmer-proximity bar), and end screens for **Caught** or **Escaped**,
both with a restart.

## Tech

- Plain static files under `game/` — no build step, no network request.
- All art is drawn on canvas; all sound is synthesised with WebAudio.
- `main.ts` (Node 22, standard library only) copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with the kit's
  vendored `vendor/makefun-game.ts`.
- `?shot=title|play|caught|escaped` stages a deterministic screenshot scene
  (a seeded autopilot plays the real rules forward).

## Play locally

```sh
node serve.ts
# open http://localhost:8080
```

## License

MIT — see `LICENSE`.
