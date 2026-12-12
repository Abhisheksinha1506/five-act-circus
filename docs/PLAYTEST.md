# Playtest Notes — Five Act Circus

## How to run

Open `game/index.html` in a browser, or `python3 -m http.server`
inside `game/`.

## Controls

- Character select: ←/→ or A/D, SPACE to start
- Juggling: SPACE to toss each falling ball
- Tightrope: ←/→ to counterbalance gusts
- Human cannon: ←/→ adjust angle, hold SPACE to charge, release to fire
- Tug of war: alternate ← and → rapidly
- Fire ring: SPACE to jump through each ring
- After the show: R or SPACE to return to character select

## Expected experience

A ~90-second five-act show ending in a crowd rating. Acts are
skill-based but forgiving; the crowd meter gives live feedback.

## Automated coverage

`game/tests/smoke.js` covers every act plus a full bot-driven show.
