/* game.js — shell for "Five Act Circus". */
(function () {
  "use strict";
  const view = GF_RENDER.init(document.getElementById("cv"));
  const ctx = view.ctx;
  const keys = {};
  let screen = "char", sel = 1, state = null;

  function readInput() {
    return {
      space: keys[" "] || keys["Spacebar"] || false,
      left: keys["ArrowLeft"] || keys["a"] || false,
      right: keys["ArrowRight"] || keys["d"] || false
    };
  }

  function newShow() {
    const id = GF_DATA.characters[sel].id;
    state = GF_SIM.createShow(id);
  }

  document.addEventListener("keydown", e => {
    keys[e.key] = true;
    if (e.key === " ") e.preventDefault();
    if (screen === "char") {
      if (e.key === "ArrowLeft" || e.key === "a") { sel = (sel + GF_DATA.characters.length - 1) % GF_DATA.characters.length; }
      if (e.key === "ArrowRight" || e.key === "d") { sel = (sel + 1) % GF_DATA.characters.length; }
      if (e.key === " ") { screen = "show"; newShow(); }
    } else if (state && state.status === "won") {
      if (e.key === "r" || e.key === "R" || e.key === " ") { screen = "char"; }
    }
  });
  document.addEventListener("keyup", e => { keys[e.key] = false; });

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (screen === "show" && state) GF_SIM.step(state, readInput(), dt);
    const screenObj = screen === "char" ? { _sel: sel } : state;
    GF_RENDER.render(ctx, view, screenObj, screen === "char" ? "char" : "show");
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
