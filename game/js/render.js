/* render.js — canvas renderer for "Five Act Circus". */
(function (root) {
  "use strict";
  const D = root.GF_DATA;
  const C = D.colors;

  function init(canvas) {
    const ctx = canvas.getContext("2d");
    function fit() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    fit();
    window.addEventListener("resize", fit);
    return { ctx, fit, w: () => canvas.clientWidth, h: () => canvas.clientHeight };
  }

  function text(ctx, str, x, y, size, color, align, bold) {
    ctx.font = (bold ? "bold " : "") + size + "px 'Trebuchet MS', sans-serif";
    ctx.fillStyle = color || C.ink;
    ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }

  function drawBackground(ctx, W, H, show) {
    // big top stripes
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    const stripe = W / 14;
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? "#221631" : "#1a0f24";
      ctx.fillRect(i * stripe, 0, stripe, H * 0.55);
    }
    // tent top
    ctx.fillStyle = "#3d2a52";
    ctx.beginPath();
    ctx.moveTo(W * 0.15, H * 0.55); ctx.lineTo(W * 0.5, H * 0.08); ctx.lineTo(W * 0.85, H * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.ring; ctx.lineWidth = 3; ctx.stroke();
    // ground
    ctx.fillStyle = "#241a30"; ctx.fillRect(0, H * 0.72, W, H * 0.28);
    ctx.fillStyle = "#7a4a8a"; ctx.fillRect(0, H * 0.72, W, 4);
  }

  function drawCrowd(ctx, W, H, score) {
    // silhouette crowd reacting to crowd score
    const n = 40, rowY = [0.78, 0.84, 0.9];
    const excite = Math.min(1, score / 80);
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < n / 3; i++) {
        const x = (i + r * 0.5) / (n / 3) * W;
        const y = rowY[r] * H;
        const bounce = Math.sin(performance.now() / 120 + i * 2.1 + r) * 8 * excite;
        ctx.fillStyle = r === 0 ? "#120a1c" : "#1c1226";
        ctx.beginPath(); ctx.arc(x, y - 16 + bounce, 9, 0, 7); ctx.fill();
        ctx.fillRect(x - 11, y - 8 + bounce, 22, 22);
      }
    }
    if (excite > 0.6) { ctx.fillStyle = "#ffe9a0"; text(ctx, "★ CROWD GOES WILD ★", W / 2, H * 0.2, 22, "#ffe9a0", "center", true); }
  }

  function drawHUD(ctx, W, H, s, label) {
    text(ctx, s.character.name + " — " + label, 16, 24, 15, s.character.color, "left", true);
    text(ctx, "SCORE " + Math.round(s.totalScore), W - 16, 24, 15, C.ink, "right", true);
    text(ctx, "ACT " + (s.actIdx + 1) + "/" + D.acts.length, W / 2, 24, 13, C.dim);
  }

  function drawChar(ctx, x, y, size, color, pose) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y - size * 0.7, size * 0.28, 0, 7); ctx.fill(); // head
    ctx.fillRect(x - size * 0.22, y - size * 0.45, size * 0.44, size * 0.7); // body
    if (pose === "air") { // legs up
      ctx.strokeStyle = color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x - 16, y + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 18, y + 12); ctx.stroke();
    }
  }

  function drawJuggle(ctx, W, H, s) {
    const a = s.act, J = D.juggle;
    const cx = W / 2, baseY = H * 0.7, scale = H / 420;
    drawChar(ctx, cx, baseY, 60 * scale, s.character.color, "stand");
    for (const b of a.balls) {
      if (b.state === "air") {
        const y = baseY - (b.y / 4.5) * H * 0.45;
        ctx.fillStyle = "#ffd75e";
        ctx.beginPath(); ctx.arc(cx + (b.y * 30 % 60) - 30, y, 11 * scale, 0, 7); ctx.fill();
        ctx.strokeStyle = "#c8962e"; ctx.lineWidth = 2; ctx.stroke();
      } else {
        ctx.fillStyle = "#8a6a30";
        ctx.beginPath(); ctx.arc(cx, baseY - 8, 11 * scale, 0, 7); ctx.fill();
      }
    }
    text(ctx, "SPACE to toss a falling ball — " + Math.ceil(a.timeLeft) + "s", cx, H * 0.92, 16, C.dim);
  }

  function drawRope(ctx, W, H, s) {
    const a = s.act, R = D.rope;
    const cx = W / 2, ropeY = H * 0.45;
    // rope sag
    ctx.strokeStyle = C.rope; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(W * 0.15, ropeY - 30); ctx.quadraticCurveTo(cx, ropeY + 40, W * 0.85, ropeY - 30); ctx.stroke();
    // pole
    ctx.strokeStyle = "#8a5a2e"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx - 40, ropeY - 60); ctx.lineTo(cx + 40, ropeY - 60); ctx.stroke();
    // tilt indicator
    const tiltX = cx + a.tilt * 140;
    drawChar(ctx, tiltX, ropeY - 62, 46, s.character.color, "stand");
    // hearts
    for (let i = 0; i < R.hearts; i++)
      text(ctx, i < a.hearts ? "♥" : "♡", W * 0.12 + i * 30, 60, 22, i < a.hearts ? "#ff6a7a" : C.dim);
    // progress
    const pct = Math.min(1, a.dist / R.trackLen);
    ctx.fillStyle = "#3a2a4a"; ctx.fillRect(W * 0.3, H - 40, W * 0.4, 10);
    ctx.fillStyle = C.good; ctx.fillRect(W * 0.3, H - 40, W * 0.4 * pct, 10);
    text(ctx, "←/→ to balance · gusts ahead", cx, H * 0.92, 16, C.dim);
  }

  function drawCannon(ctx, W, H, s) {
    const a = s.act, Cn = D.cannon;
    const cx = W / 0.62, gy = H * 0.78;
    // cannon
    ctx.save(); ctx.translate(cx, gy); ctx.rotate(-a.angle * Math.PI / 180);
    ctx.fillStyle = C.cannon;
    ctx.fillRect(-70, -18, 90, 36);
    ctx.fillStyle = "#3a6ab0"; ctx.fillRect(10, -22, 14, 44);
    ctx.restore();
    drawChar(ctx, cx - 10, gy - 60, 50, s.character.color, a.phase === "flight" ? "air" : "stand");
    // target
    const tx = W * 0.62 + (Cn.targetDist / 25) * (W * 0.4);
    ctx.strokeStyle = "#ff6a55"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tx, gy - 30, 26, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, gy - 30, 14, 0, 7); ctx.stroke();
    text(ctx, "TARGET", tx, gy + 8, 13, "#ff6a55");
    if (a.phase === "aim") {
      text(ctx, "angle " + Math.round(a.angle) + "° — SPACE to start power, release to fire", W / 2, H * 0.92, 16, C.dim);
    } else if (a.phase === "charge") {
      ctx.fillStyle = "#3a2a4a"; ctx.fillRect(W / 2 - 150, H * 0.88, 300, 14);
      ctx.fillStyle = C.fire; ctx.fillRect(W / 2 - 150, H * 0.88, 300 * (a.power / Cn.powerMax), 14);
      text(ctx, "RELEASE SPACE TO FIRE!", W / 2, H * 0.95, 16, "#ff9a3c", "center", true);
    } else {
      ctx.fillStyle = s.character.color;
      ctx.beginPath(); ctx.arc(cx + a.x * 30, gy - a.y * 26, 12, 0, 7); ctx.fill();
    }
    text(ctx, "attempts: " + a.attempts, W - 16, 60, 14, C.dim, "right");
  }

  function drawTug(ctx, W, H, s) {
    const a = s.act, T = D.tug;
    const cy = H * 0.45, cx = W / 2;
    // rope
    const pull = a.meter / T.meterMax; // -1..1
    ctx.strokeStyle = "#d8cfc0"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(W * 0.1, cy); ctx.lineTo(W * 0.9, cy); ctx.stroke();
    // knot position shows pull
    const kx = cx + pull * W * 0.25;
    ctx.fillStyle = "#8a2e2e";
    ctx.beginPath(); ctx.arc(kx, cy, 16, 0, 7); ctx.fill();
    // teams
    for (let i = 0; i < 4; i++) {
      drawChar(ctx, W * 0.25 + i * 40, cy + 60, 34, "#5aa7ff", "stand");
      drawChar(ctx, W * 0.75 - i * 40, cy + 60, 34, "#ff6a55", "stand");
    }
    // meter
    ctx.fillStyle = "#3a2a4a"; ctx.fillRect(W * 0.3, H * 0.75, W * 0.4, 16);
    const mid = W * 0.5;
    ctx.fillStyle = C.tugP; ctx.fillRect(mid - (W * 0.2) * Math.max(0, pull + 1) / 2 * (pull >= 0 ? 1 : 0), H * 0.75, (W * 0.2) * Math.abs(pull), 16);
    ctx.fillStyle = C.tugE; ctx.fillRect(mid, H * 0.75, (W * 0.2) * Math.abs(Math.min(0, pull)) * (pull < 0 ? 1 : 0) , 16);
    ctx.fillStyle = "#fff"; ctx.fillRect(mid - 2, H * 0.74, 4, 18);
    text(ctx, Math.ceil(a.timeLeft) + "s", W / 2, H * 0.15, 20, C.ink, "center", true);
    text(ctx, "ALTERNATE ← → fast — same side twice = penalty!", W / 2, H * 0.92, 16, C.dim);
  }

  function drawFire(ctx, W, H, s) {
    const a = s.act, F = D.firering;
    const gy = H * 0.78, px = W * 0.3;
    // rings approaching from right
    for (const r of a.rings) {
      const rx = px + (r.x / 14) * (W * 0.55);
      const ry = gy - 80;
      // fire ring
      ctx.strokeStyle = C.fire; ctx.lineWidth = 10;
      ctx.shadowColor = "#ff6a00"; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.ellipse(rx, ry, 34, 48, 0, 0, 7); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,120,30,0.15)";
      ctx.beginPath(); ctx.ellipse(rx, ry, 30, 44, 0, 0, 7); ctx.fill();
    }
    // performer
    drawChar(ctx, px, gy - a.y * 30, 50, s.character.color, a.phase === "air" ? "air" : "stand");
    // results so far
    text(ctx, a.results.join(" ") || "—", W / 2, H * 0.15, 18, C.ink, "center", true);
    text(ctx, "SPACE to jump through the fire rings — " + a.ringIdx + "/" + F.rings, W / 2, H * 0.92, 16, C.dim);
  }

  function render(ctx, view, s, screen) {
    const W = view.w(), H = view.h();
    drawBackground(ctx, W, H, s);
    if (screen === "char") {
      text(ctx, D.title.toUpperCase(), W / 2, H * 0.2, 44, C.ring, "center", true);
      text(ctx, "choose your performer", W / 2, H * 0.27, 18, C.dim);
      D.characters.forEach((ch, i) => {
        const x = W * (0.2 + i * 0.2), y = H * 0.55;
        ctx.fillStyle = screen._sel === i ? ch.color : "#2c1f3d";
        ctx.beginPath(); ctx.arc(x, y - 60, 34, 0, 7); ctx.fill();
        drawChar(ctx, x, y, 70, ch.color, "stand");
        text(ctx, ch.name, x, y + 30, 18, ch.color, "center", true);
        text(ctx, ch.perk, x, y + 52, 12, C.dim);
      });
      text(ctx, "←/→ choose · SPACE to start the show", W / 2, H * 0.9, 16, C.dim);
      return;
    }
    if (s.status === "won") {
      drawCrowd(ctx, W, H, 100);
      text(ctx, "THE SHOW IS OVER", W / 2, H * 0.2, 36, C.ring, "center", true);
      text(ctx, "Rating: " + s.rating, W / 2, H * 0.3, 24, "#ffe9a0", "center", true);
      text(ctx, "Final score: " + Math.round(s.totalScore), W / 2, H * 0.38, 20, C.ink);
      text(ctx, "R to run it back", W / 2, H * 0.85, 16, C.dim);
      return;
    }
    const a = s.act;
    if (!a) return;
    const label = a.def.name + " — crowd meter will judge your score";
    drawHUD(ctx, W, H, s, label);
    switch (a.def.id) {
      case "juggle":   drawJuggle(ctx, W, H, s); break;
      case "rope":     drawRope(ctx, W, H, s); break;
      case "cannon":   drawCannon(ctx, W, H, s); break;
      case "tug":      drawTug(ctx, W, H, s); break;
      case "firering": drawFire(ctx, W, H, s); break;
    }
    // crowd meter at bottom of act
    const crowd = a.done ? a.crowd : Math.min(100, a.score / (a.def.par || 1) * 100);
    ctx.fillStyle = "#2c1f3d"; ctx.fillRect(W / 2 - 120, H - 26, 240, 12);
    ctx.fillStyle = crowd > 60 ? C.good : crowd > 30 ? "#e8c96a" : C.bad;
    ctx.fillRect(W / 2 - 120, H - 26, 240 * crowd / 100, 12);
    text(ctx, "CROWD", W / 2 - 132, H - 20, 10, C.dim, "right");
  }

  root.GF_RENDER = { init, render };
})(typeof window !== "undefined" ? window : globalThis);
