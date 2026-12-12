# Game Design

## Inferred structure

The layout set implies a show-flow structure: main menu → character
select → act sequence with HUD + how-to-play overlays → end-game
screen. Camera paths (`Path_01..04`) suggest cinematic camera moves,
probably act intros or scene transitions. The `3_2_1_go` layout marks
act starts.

## Judging model

Per-act HUDs and an end-game screen are consistent with a
crowd-judged scoring model (each act produces a score the crowd
reacts to). Exact scoring formulas are unrecoverable.

## The

`game/` implements an original interpretation:

- **Five acts** — juggling (timed catches), tightrope (balance vs.
  gusts), human cannon (angle/power ballistics), tug-of-war (alternating
  mashing vs. AI pull), fire ring (jump timing).
- **Crowd meter** — live per-act crowd bar; final rating tiers:
  SHOWSTOPPER / CROWD FAVORITE / POLITE APPLAUSE / BOMBED.
- **Pure-JS sim** (`js/sim.js`) is headless-testable;
  `tests/smoke.js` exercises every act plus a full-show run.
