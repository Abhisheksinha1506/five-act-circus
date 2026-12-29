# Five Act Circus

![Concept art: Under a striped big top a human cannonball soars past a tightrope walker and a ring of fire.](docs/concept-art.svg)

Choose one of four performers and play a five-act show judged by the crowd.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://five-act-circus.vercel.app

![five-act-circus Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["tent, crowd, ground, begin"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Stripe"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Four playable characters** — Clown, Rin, Mimi, and Bram, each with
  a distinct perk (wider juggle window, cannon power, tug-of-war pull,
  tightrope stability).
- **Five skill acts** — Juggling (timed tosses), Tightrope
  (balance against gusts), Human Cannon (angle and power ballistics),
  Tug of War (alternating mashing against an AI pull), and Fire Ring
  (jump timing through flaming hoops).
- **Crowd judging** — a live crowd meter per act plus a final show
  rating: SHOWSTOPPER, CROWD FAVORITE, POLITE APPLAUSE, or BOMBED.
- **Headless-testable sim** — the entire game logic lives in a pure
  JavaScript simulation core with no DOM dependencies.
- **Zero dependencies** — plain HTML5 canvas and vanilla JS; no build
  step, no frameworks, no network calls.

## How to play / controls

Open `game/index.html` directly in any modern browser — no server
required. Alternatively serve the `game/` folder with any static file
server.

| Screen | Controls |
|---|---|
| Character select | ←/→ or A/D to choose, SPACE to start |
| Juggling | SPACE to toss each falling ball |
| Tightrope | ←/→ to counterbalance gusts |
| Human cannon | ←/→ adjust angle, hold SPACE to charge, release to fire |
| Tug of war | alternate ← and → rapidly |
| Fire ring | SPACE to jump through each ring |
| End of show | R or SPACE to return to character select |

## Getting started

1. Clone or download this repository.
2. Open `game/index.html` in a browser, or run
   `python3 -m http.server` inside `game/` and visit
   `http://localhost:8000`.
3. Choose a performer and start the show.

To verify the simulation without a browser:

```
node game/tests/smoke.js
```

To lint all JavaScript:

```
for f in game/js/*.js game/tests/*.js; do node --check "$f"; done
```

## Game content

The show consists of five acts in a fixed order:

1. **Juggling** — 30 seconds of cascade juggling; SPACE tosses balls
   as they fall toward the catch line.
2. **Tightrope** — 40 seconds balancing along a rope while random
   gusts push the performer off-line; three falls end the act early.
3. **Human cannon** — three attempts to land a human projectile on a
   target by adjusting angle and charge power.
4. **Tug of war** — 30 seconds of alternating ←/→ mashing to pull the
   rope meter past the AI team's side.
5. **Fire ring** — five flaming hoops; jump (SPACE) through each one
   as it crosses the performer.

Each act's raw score is normalized against a par value into a 0–100 crowd meter. The final rating compares the total to the sum of pars.

## Project structure

```
game/            Playable browser game (static site)
  index.html     Entry point
  css/style.css  Page styling
  js/data.js     Characters, acts, tunables
  js/sim.js      Pure simulation core (GF_SIM.step)
  js/render.js   Canvas renderer (GF_RENDER)
  js/game.js     Input handling and main loop
  tests/smoke.js Headless Node smoke test
wiki/            Documentation wiki (open wiki/index.html)
  01-overview.md … 05-faq.md
docs/            Build plan, playtest notes, known issues
TITLE.txt        Canonical game title
DESCRIPTION.txt  One-line repo description
TOPICS.txt       GitHub topics
LICENSE          MIT license
TODO.md          Future work
BUILD_COMMANDS.txt  Lint/smoke commands used by the build gate
```

## Roadmap / known issues

See `docs/KNOWN_ISSUES.md` and `TODO.md`. Highlights: only five of the
ten catalogued acts are implemented, character perks are invented
stand-ins for unrecoverable tuning, and there is no save persistence.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
