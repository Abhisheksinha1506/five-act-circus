/*
   Original circus party game built on the recovered asset tree:
   characters Clown/Rin/Mimi/Bram and acts juggling, tightrope,
   human cannon, tug-of-war, fire ring (from Characters/* and
   Config/*.conf paths). */
(function (root) {
  "use strict";

  const DATA = {
    title: "Five Act Circus",
    subtitle: "Five acts. One restless crowd.",
    characters: [
      { id: "clown", name: "CLOWN", color: "#ff8a5a", perk: "+10% juggle catch window" },
      { id: "lee",   name: "RIN",   color: "#5aa7ff", perk: "+10% cannon power" },
      { id: "mimi",  name: "MIMI",  color: "#ff7ab8", perk: "+15% tug-of-war pull" },
      { id: "tod",   name: "BRAM",   color: "#7ee08a", perk: "+10% tightrope stability" }
    ],
    acts: [
      { id: "juggle",  name: "JUGGLING",      asset: "Characters/Clown/Juggling.brres",     duration: 30, par: 20 },
      { id: "rope",    name: "TIGHTROPE",     asset: "Characters/Bram/TightRope.brres",      duration: 40, par: 30 },
      { id: "cannon",  name: "HUMAN CANNON",  asset: "Characters/Rin/HumanCannon.brres",   attempts: 3, par: 300 },
      { id: "tug",     name: "TUG OF WAR",    asset: "Characters/Mimi/TugoWar.brres",       duration: 30, par: 70 },
      { id: "firering",name: "FIRE RING",     asset: "Animals/FireRingTiger.brres",        attempts: 5, par: 500 }
    ],
    juggle: { balls: 3, gravity: 9.8, tossV: 7.5, catchY: 1.4, scorePer: 10, dropPenalty: 5, respawnDelay: 0.8 },
    rope:   { speed: 0.9, gustInterval: [0.8, 1.8], gustStrength: [0.15, 0.4],
              tiltGain: 0.8, playerGain: 2.4, tiltDecay: 0.5, fallAt: 1.0,
              recoverBelow: 0.55, hearts: 3, scorePerMeter: 10, trackLen: 30 },
    cannon: { gravity: 9.8, minA: 15, maxA: 80, angleSpeed: 60, powerRate: 0.8, powerMax: 1.3,
              muzzleV: 14, targetDist: 18, scoreFalloff: 12, attempts: 3 },
    tug:    { meterMax: 100, playerPull: 6, aiPull: 4.5, mashWindow: 0.45,
              wrongPenalty: 2, duration: 30, scorePerPoint: 5 },
    firering: { rings: 5, ringSpeed: 2.2, jumpV: 6.5, gravity: 12,
                ringSpacing: 3.2, scorePer: 100, missPenalty: 0 },
    crowd:  { starsPerAct: true },
    colors: {
      bg: "#1a0f24", ring: "#e8c96a", ink: "#f0e6d2", dim: "#9a8fb0",
      good: "#7ee08a", bad: "#ff6a55", rope: "#d8e4cd", fire: "#ff9a3c",
      cannon: "#5aa7ff", tugP: "#5aa7ff", tugE: "#ff6a55"
    }
  };

  root.GF_DATA = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})(typeof window !== "undefined" ? window : globalThis);
