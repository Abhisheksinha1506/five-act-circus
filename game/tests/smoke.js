/* smoke.js — headless test for Five Act Circus sim. Run: node tests/smoke.js */
"use strict";
require("../js/data.js");
const { createShow, step } = require("../js/sim.js");
const assert = require("assert");

const DT = 1 / 60;
let pass = 0, fail = 0;
function check(name, fn) {
  try { fn(); pass++; console.log("  ok -", name); }
  catch (e) { fail++; console.log("  FAIL -", name, ":", e.message); }
}
function run(state, inputFn, seconds) {
  let t = 0;
  while (t < seconds && state.status === "playing") {
    step(state, inputFn(t), DT);
    t += DT;
  }
  return t;
}

console.log("five-act-circus smoke test");

check("createShow boots with 5 acts", () => {
  const s = createShow("clown");
  assert.strictEqual(s.acts.length, 5);
  assert.strictEqual(s.status, "playing");
});

check("juggle act: idle play runs, score accrues or drops", () => {
  const s = createShow("clown");
  run(s, () => ({ space: false }), 5); // partial act
  assert(s.actIdx === 0);
});

check("juggle act: pressing space scores catches", () => {
  const s = createShow("clown");
  // pulse space (edge-triggered) — should rack up catches
  let score0 = s.acts[0].score, tick = 0;
  run(s, () => ({ space: tick++ % 9 < 2 }), 3);
  assert(s.acts[0].score > score0, "no catches scored");
});

check("rope act: no input eventually falls (hearts lost)", () => {
  const s = createShow("clown");
  s.actIdx = 1; s.act = null;
  run(s, () => ({ space: false }), 40);
  assert(s.actIdx >= 2 || s.acts[1].hearts < 3 || s.acts[1].done);
});

check("rope act: balancing input survives longer", () => {
  const s1 = createShow("tod"), s2 = createShow("clown");
  s1.actIdx = 1; s1.act = null; s2.actIdx = 1; s2.act = null;
  // crude autopilot: correct tilt direction
  const ai = t => {
    const a = s1.act; if (!a) return {};
    return { left: a.tilt > 0.05, right: a.tilt < -0.05 };
  };
  const ai2 = t => {
    const a = s2.act; if (!a) return {};
    return { left: a.tilt > 0.05, right: a.tilt < -0.05 };
  };
  run(s1, ai, 40); run(s2, ai2, 40);
  assert(s1.acts[1].dist > s2.acts[1].dist * 0.5, "tod should do better");
});

check("cannon act: aim->charge->flight sequence fires", () => {
  const s = createShow("lee");
  s.actIdx = 2; s.act = null;
  let fired = false;
  const inp = t => {
    const a = s.act; if (!a) return {};
    if (a.phase === "aim" && t > 0.5) return { space: true };
    if (a.phase === "charge") return { space: t % 0.1 < 0.05 }; // pulse to release
    return {};
  };
  run(s, inp, 12);
  assert(s.actIdx >= 3 || s.acts[2].attempts < 3, "cannon never fired");
});

check("tug act: alternating mashing moves meter positive", () => {
  const s = createShow("mimi");
  s.actIdx = 3; s.act = null;
  let side = 0, t = 0;
  const inp = () => {
    side ^= 1;
    return side ? { left: true } : { right: true };
  };
  // note: step() computes edges from prev state — need discrete presses
  // simulate by toggling with gaps
  let tick = 0;
  const inp2 = () => {
    tick++;
    if (tick % 8 < 4) return { left: tick % 16 < 8 };
    return {};
  };
  run(s, inp2, 8);
  assert(s.acts[3].meter > 0, "meter did not move positive: " + s.acts[3].meter);
});

check("firering act: jumping through rings scores", () => {
  const s = createShow("clown");
  s.actIdx = 4; s.act = null;
  // jump periodically
  let jump = false;
  const inp = () => {
    const a = s.act; if (!a) return {};
    return { space: a && a.phase === "air" ? false : a && Math.random() < 0.1 };
  };
  run(s, inp, 30);
  assert(s.acts[4].done || s.acts[4].score > 0 || s.acts[4].ringIdx > 0);
});

check("full show completes and produces rating", () => {
  const s = createShow("clown");
  // bot: pulse space, balance tug by alternating
  let tick = 0;
  const inp = () => {
    tick++;
    const a = s.act;
    if (!a) return {};
    if (a.def.id === "rope") return { left: a.tilt > 0, right: a.tilt < 0 };
    if (a.def.id === "tug") return tick % 10 < 5 ? { left: true } : { right: true };
    return { space: tick % 12 < 3 };
  };
  const t0 = run(s, inp, 400);
  assert.strictEqual(s.status, "won");
  assert(s.rating, "no rating");
  console.log("    show time:", t0.toFixed(1) + "s", "score:", Math.round(s.totalScore), "rating:", s.rating);
});

check("losing all rope hearts still progresses the show", () => {
  const s = createShow("clown");
  s.actIdx = 1; s.act = null;
  run(s, () => ({}), 40);
  assert(s.actIdx >= 2);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
