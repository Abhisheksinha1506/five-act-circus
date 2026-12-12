/*
   Circus party engine: character select + five crowd-judged acts
   (juggle, tightrope, human cannon, tug-of-war, fire ring). No DOM. */
(function (root) {
  "use strict";

  const D = root.GF_DATA;

  function mkAct(idx) {
    const def = D.acts[idx];
    const a = { def, idx, score: 0, timeLeft: def.duration || 0,
                attemptsLeft: def.attempts || 0, done: false, crowd: 0 };
    switch (def.id) {
      case "juggle":
        a.balls = [];
        for (let i = 0; i < D.juggle.balls; i++)
          a.balls.push({ y: 0.5 + i * 1.1, v: D.juggle.tossV * (1 - i * 0.15), state: "air", t: 0 });
        a.combo = 0; break;
      case "rope":
        a.dist = 0; a.tilt = 0; a.omega = 0; a.hearts = D.rope.hearts;
        a.gustT = 1.0; a.alive = true; break;
      case "cannon":
        a.phase = "aim"; a.angle = 45; a.power = 0; a.attempts = def.attempts;
        break;
      case "tug":
        a.meter = 0; a.lastSide = null; a.mashT = 0; a.aiT = 0; break;
      case "firering":
        a.rings = []; a.y = 0; a.vy = 0; a.phase = "run"; a.ringIdx = 0;
        a.spawnT = 0; a.jumped = false; a.results = [];
        break;
    }
    return a;
  }

  function createShow(charId) {
    const ch = D.characters.find(c => c.id === charId) || D.characters[0];
    return {
      status: "playing", character: ch, actIdx: 0, totalScore: 0,
      acts: D.acts.map((_, i) => mkAct(i)),
      act: null, prevSpace: false, spaceEdge: false, prevLeft: false, prevRight: false,
      leftEdge: false, rightEdge: false, showT: 0, rating: null
    };
  }

  /* ---------- JUGGLE ---------- */
  function stepJuggle(s, a, input, dt) {
    const J = D.juggle, winMul = s.character.id === "clown" ? 1.1 : 1;
    a.timeLeft -= dt;
    for (const b of a.balls) {
      if (b.state === "air") {
        b.v -= J.gravity * dt; b.y += b.v * dt;
        if (b.v < 0 && b.y <= J.catchY * winMul && input.spaceEdge) {
          b.v = J.tossV; b.y = Math.max(b.y, 1.0);
          a.score += J.scorePer; a.combo++;
        } else if (b.y <= 0) {
          b.state = "ground"; b.t = J.respawnDelay;
          a.score = Math.max(0, a.score - J.dropPenalty); a.combo = 0;
        }
      } else if (b.state === "ground") {
        b.t -= dt;
        if (b.t <= 0) { b.state = "air"; b.v = J.tossV * 0.8; b.y = 0.4; }
      }
    }
    if (a.timeLeft <= 0.001) a.done = true;
  }

  /* ---------- TIGHTROPE ---------- */
  function stepRope(s, a, input, dt) {
    const R = D.rope, stabMul = s.character.id === "tod" ? 1.15 : 1;
    a.timeLeft -= dt;
    if (a.hearts <= 0) { a.done = true; return; }
    a.dist += R.speed * dt * 0.8;   // meters-ish progress
    a.gustT -= dt;
    if (a.gustT <= 0) {
      a.gustT = R.gustInterval[0] + Math.random() * (R.gustInterval[1] - R.gustInterval[0]);
      a.omega += (Math.random() < 0.5 ? -1 : 1) * (R.gustStrength[0] + Math.random() * (R.gustStrength[1] - R.gustStrength[0]));
    }
    if (input.left) a.omega -= R.playerGain * dt;
    if (input.right) a.omega += R.playerGain * dt;
    a.omega *= (1 - R.tiltDecay * dt * stabMul);
    a.tilt += a.omega * dt;
    a.tilt = Math.max(-1.3, Math.min(1.3, a.tilt));
    a.score += R.scorePerMeter * dt * Math.max(0, 1 - Math.abs(a.tilt)) * 0.2;
    if (Math.abs(a.tilt) >= R.fallAt) { a.hearts--; a.tilt = 0; a.omega = 0; }
    if (a.timeLeft <= 0.001 || a.dist >= R.trackLen) a.done = true;
  }

  /* ---------- HUMAN CANNON ---------- */
  function stepCannon(s, a, input, dt) {
    const C = D.cannon, powMul = s.character.id === "lee" ? 1.1 : 1;
    if (a.attempts <= 0) { a.done = true; return; }
    if (a.phase === "aim") {
      // angle auto-sweeps; player adjusts with arrows, SPACE locks power charge start
      a.angle += C.angleSpeed * dt * (a.angleDir || 1);
      if (a.angle > C.maxA) { a.angle = C.maxA; a.angleDir = -1; }
      if (a.angle < C.minA) { a.angle = C.minA; a.angleDir = 1; }
      if (input.left) a.angle -= C.angleSpeed * 1.4 * dt;
      if (input.right) a.angle += C.angleSpeed * 1.4 * dt;
      if (input.space) { a.phase = "charge"; a.power = 0; a.chargeT = 0; }
    } else if (a.phase === "charge") {
      a.chargeT = (a.chargeT || 0) + dt;
      a.power = Math.min(C.powerMax, a.power + dt * C.powerRate);
      if (!input.space || a.chargeT > 1.6 || a.power >= C.powerMax) {
        // fire!
        const rad = a.angle * Math.PI / 180;
        const v = C.muzzleV * powMul * (0.5 + a.power);
        a.vx = Math.cos(rad) * v; a.vy = -Math.sin(rad) * v;
        a.x = 0; a.y = 0; a.phase = "flight"; a.chargeT = 0;
      }
    } else if (a.phase === "flight") {
      a.vy += C.gravity * dt; a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.y >= 0 && a.vy > 0) {
        const miss = Math.abs(a.x - C.targetDist);
        a.score += Math.max(0, Math.round(D.acts[2].par - miss * C.scoreFalloff));
        a.attempts--; a.phase = "aim"; a.angle = 45; a.angleDir = 1; a.x = a.y = 0;
      }
    }
  }

  /* ---------- TUG OF WAR ---------- */
  function stepTug(s, a, input, dt) {
    const T = D.tug, pullMul = s.character.id === "mimi" ? 1.15 : 1;
    a.timeLeft -= dt;
    // player mashes left/right alternately
    if (input.leftEdge || input.rightEdge) {
      const side = input.leftEdge ? "L" : "R";
      if (side !== a.lastSide) {
        a.meter += T.playerPull * pullMul;
        a.lastSide = side; a.mashT = T.mashWindow;
      } else {
        a.meter -= T.wrongPenalty;
      }
    }
    a.mashT -= dt;
    if (a.mashT <= 0) a.lastSide = null;
    // AI pulls back steadily + surges
    a.aiT -= dt;
    const aiRate = T.aiPull * (a.aiT <= 0 ? 1.8 : 1);
    if (a.aiT <= 0) a.aiT = 2 + Math.random() * 3;
    a.meter -= aiRate * dt;
    a.meter = Math.max(-T.meterMax, Math.min(T.meterMax, a.meter));
    a.score = Math.max(0, (a.meter + T.meterMax) / 2) * T.scorePerPoint * 0.2;
    if (a.meter >= T.meterMax) { a.done = true; a.score += 200; }
    else if (a.meter <= -T.meterMax) { a.done = true; }
    else if (a.timeLeft <= 0.001) a.done = true;
  }

  /* ---------- FIRE RING ---------- */
  function stepFire(s, a, input, dt) {
    const F = D.firering;
    if (a.ringIdx >= F.rings) { a.done = true; return; }
    a.spawnT -= dt;
    if (a.rings.length === 0 || a.rings[a.rings.length - 1].x > F.ringSpacing) {
      if (a.rings.length < F.rings) a.rings.push({ x: 0 });
    }
    for (const r of a.rings) r.x += F.ringSpeed * dt;
    // performer auto-runs; SPACE jumps
    if (input.spaceEdge && a.phase === "run") { a.phase = "air"; a.vy = F.jumpV; a.jumped = true; }
    if (a.phase === "air") {
      a.vy -= F.gravity * dt; a.y += a.vy * dt;
      if (a.y <= 0) { a.y = 0; a.phase = "run"; a.jumped = false; }
    }
    // ring pass check: performer at x≈ring.x when ring crosses center
    for (const r of a.rings) {
      if (!r.scored && r.x >= 1.0) {
        r.scored = true;
        const through = a.y > 0.8 && a.y < 2.6; // must be airborne in ring window
        if (through) { a.score += F.scorePer; a.results.push("O"); }
        else { a.results.push("X"); }
        a.ringIdx++;
      }
    }
    a.rings = a.rings.filter(r => r.x < 14);
    if (a.rings.length === 0 && a.spawnT <= 0) a.spawnT = 0.4;
    if (a.ringIdx >= F.rings && a.rings.length === 0) a.done = true;
  }

  /* ---------- SHOW FLOW ---------- */
  function crowdScore(a) {
    const par = a.def.par || 1;
    return Math.max(0, Math.min(100, Math.round(a.score / par * 100)));
  }

  function step(s, input, dt) {
    if (s.status !== "playing") return;
    s.showT += dt;
    s.leftEdge = input.left && !s.prevLeft;
    s.rightEdge = input.right && !s.prevRight;
    s.prevLeft = !!input.left; s.prevRight = !!input.right;
    s.spaceEdge = input.space && !s.prevSpace;
    s.prevSpace = !!input.space;
    input.spaceEdge = s.spaceEdge; input.leftEdge = s.leftEdge; input.rightEdge = s.rightEdge;
    if (!s.act) s.act = s.acts[s.actIdx];
    const a = s.act;
    switch (a.def.id) {
      case "juggle":   stepJuggle(s, a, input, dt); break;
      case "rope":     stepRope(s, a, input, dt); break;
      case "cannon":   stepCannon(s, a, input, dt); break;
      case "tug":      stepTug(s, a, input, dt); break;
      case "firering": stepFire(s, a, input, dt); break;
    }
    if (a.done) {
      a.crowd = crowdScore(a);
      s.totalScore += Math.round(a.score);
      s.actIdx++; s.act = null;
      if (s.actIdx >= D.acts.length) {
        s.status = "won";
        const par = D.acts.reduce((x, d) => x + (d.par || 0), 0);
        const r = s.totalScore / par;
        s.rating = r >= 0.9 ? "SHOWSTOPPER" : r >= 0.6 ? "CROWD FAVORITE" : r >= 0.3 ? "POLITE APPLAUSE" : "BOMBED";
      }
    }
  }

  const API = { createShow, step, crowdScore };
  root.GF_SIM = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
