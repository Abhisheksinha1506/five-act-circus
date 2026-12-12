# Build Plan — Five Act Circus

## Architecture

Vanilla JS, no build step, no dependencies. `game/` is served as a
static site.

- `js/data.js` — characters, acts, tunables (UMD-ish global `GF_DATA`)
- `js/sim.js` — pure simulation core (`GF_SIM.step(state, input, dt)`),
  headless-testable in Node
- `js/render.js` — canvas renderer (`GF_RENDER`)
- `js/game.js` — input + main loop shell
- `tests/smoke.js` — Node smoke test driving the sim

## Verification

`node game/tests/smoke.js` must pass: boot, per-act mechanics,
full-show completion with rating, and stability.
