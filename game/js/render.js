/* render.js — canvas renderer for "Five Act Circus".
   Big-top spectacle: striped canvas, spotlight cones, sawdust ring,
   cheering crowd, detailed performer per character, particle flourish. */
(function (root) {
  "use strict";

  const D = root.GF_DATA;
  const C = D.colors;
  const FX = (typeof window !== "undefined" ? window.FX : require("./fx.js"));

  let parts = [];
  function burst(x, y, color, n) {
    for (let i = 0; i < (n || 8); i++) {
      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 120;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.6 + Math.random() * 0.5, max: 1, color, r: 2 + Math.random() * 3 });
    }
  }
  let lastScore = -1;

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

  /* ---------- shared scenery ---------- */
  function drawTent(ctx, W, H, t) {
    // night sky inside the big top
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#140b20"); sky.addColorStop(0.55, "#241536"); sky.addColorStop(1, "#120a18");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    // canvas stripes
    const stripe = W / 16;
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 ? "#2a1a3d" : "#221230";
      ctx.fillRect(i * stripe, 0, stripe, H * 0.6);
    }
    // tent ceiling curve
    ctx.fillStyle = "#3a2452";
    ctx.beginPath();
    ctx.moveTo(0, H * 0.6);
    ctx.quadraticCurveTo(W / 2, -H * 0.25, W, H * 0.6);
    ctx.lineTo(W, H * 0.72); ctx.lineTo(0, H * 0.72);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.ring; ctx.lineWidth = 4; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(0, H * 0.6); ctx.quadraticCurveTo(W / 2, -H * 0.25, W, H * 0.6); ctx.stroke();
    ctx.globalAlpha = 1;

    // bunting flags along the curve
    const flags = ["#ff6a7a", "#ffd75e", "#7ee08a", "#5aa7ff", "#ff8a5a"];
    for (let i = 0; i < 18; i++) {
      const fx = (i + 0.5) / 18 * W;
      const fy = H * 0.6 - Math.sin((i + 0.5) / 18 * Math.PI) * H * 0.16;
      const sway = Math.sin(t * 2 + i) * 2;
      ctx.fillStyle = flags[i % flags.length];
      ctx.beginPath();
      ctx.moveTo(fx - 7, fy); ctx.lineTo(fx + 7, fy); ctx.lineTo(fx + sway, fy + 14);
      ctx.closePath(); ctx.fill();
    }

    // spotlight cones
    for (const [sx, col] of [[W * 0.2, "255,220,120"], [W * 0.5, "255,255,255"], [W * 0.8, "180,140,255"]]) {
      const flick = 0.05 + 0.02 * Math.sin(t * 7 + sx);
      const g = ctx.createLinearGradient(sx, 0, sx, H * 0.75);
      g.addColorStop(0, `rgba(${col},${flick * 2})`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sx - 12, 0); ctx.lineTo(sx + 12, 0);
      ctx.lineTo(sx + W * 0.09, H * 0.75); ctx.lineTo(sx - W * 0.09, H * 0.75);
      ctx.closePath(); ctx.fill();
    }

    // sawdust ring
    ctx.fillStyle = "#c8a86a";
    ctx.beginPath(); ctx.ellipse(W / 2, H * 0.82, W * 0.36, H * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b09458";
    ctx.beginPath(); ctx.ellipse(W / 2, H * 0.82, W * 0.32, H * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    // ring rope
    ctx.strokeStyle = "#8a2e2e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(W / 2, H * 0.8, W * 0.36, H * 0.09, 0, Math.PI, Math.PI * 2); ctx.stroke();

    // ground shadow band
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
  }

  function drawCrowd(ctx, W, H, score, t) {
    const n = 46;
    const excite = Math.min(1, score / 80 + 0.15);
    for (let r = 0; r < 3; r++) {
      const yBase = H * (0.9 + r * 0.045);
      for (let i = 0; i < n / 3; i++) {
        const x = (i + 0.5) / (n / 3) * W + Math.sin(i * 3 + r) * 6;
        const bounce = Math.abs(Math.sin(t * (4 + excite * 6) + i * 1.7 + r * 2)) * 10 * excite;
        const s = 8 + r * 2;
        // body
        ctx.fillStyle = ["#1c1226", "#241a30", "#120a1c"][r];
        ctx.beginPath(); ctx.ellipse(x, yBase - s + bounce * 0.4, s * 1.1, s * 1.3, 0, 0, Math.PI * 2); ctx.fill();
        // head
        ctx.beginPath(); ctx.arc(x, yBase - s * 2.4 + bounce, s * 0.7, 0, Math.PI * 2); ctx.fill();
        // phone lights
        if ((i * 7 + r) % 5 === 0 && excite > 0.4) {
          ctx.fillStyle = "#bfe3ff";
          ctx.fillRect(x + s * 0.8, yBase - s * 3.2 + bounce, 2.5, 4);
        }
      }
    }
    if (excite > 0.55) {
      text(ctx, "★ THE CROWD GOES WILD ★", W / 2, H * 0.12, 22, "#ffe9a0", "center", true);
    }
  }

  function drawChar(ctx, x, y, size, color, pose, t, chId) {
    const u = size / 60;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(x, y + 4, size * 0.4, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = color;
    // legs
    ctx.strokeStyle = color; ctx.lineWidth = 7 * u; ctx.lineCap = "round";
    const step = pose === "run" ? Math.sin(t * 14) * 6 * u : 0;
    ctx.beginPath(); ctx.moveTo(-4 * u, -size * 0.32); ctx.lineTo(-6 * u + step, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4 * u, -size * 0.32); ctx.lineTo(6 * u - step, 0); ctx.stroke();
    // torso (costume)
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-size * 0.24 * u * 3, -size * 0.72);
    ctx.quadraticCurveTo(0, -size * 0.95, size * 0.24 * u * 3, -size * 0.72);
    ctx.lineTo(size * 0.2, -size * 0.3);
    ctx.lineTo(-size * 0.2, -size * 0.3);
    ctx.closePath(); ctx.fill();
    // ruffle trim
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * size * 0.1 * u, -size * 0.32, size * 0.05 * u, 0, Math.PI); ctx.fill();
    }
    // arms
    ctx.strokeStyle = color; ctx.lineWidth = 5 * u;
    const armA = pose === "air" ? -0.9 : pose === "run" ? Math.sin(t * 14) * 0.5 : 0.15;
    ctx.beginPath(); ctx.moveTo(-size * 0.2, -size * 0.62); ctx.lineTo(-size * 0.2 - Math.sin(armA) * size * 0.28, -size * 0.62 - Math.cos(armA) * size * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.2, -size * 0.62); ctx.lineTo(size * 0.2 + Math.sin(-armA) * size * 0.28, -size * 0.62 - Math.cos(-armA) * size * 0.28); ctx.stroke();
    // head
    ctx.fillStyle = "#f0c8a0";
    ctx.beginPath(); ctx.arc(0, -size * 0.82, size * 0.16, 0, Math.PI * 2); ctx.fill();
    // hat / hair per character
    ctx.fillStyle = "#3a2a1a";
    if (chId === "clown") {
      // floppy hat
      ctx.fillRect(-size * 0.18, -size * 1.0, size * 0.36, size * 0.08);
      ctx.beginPath(); ctx.arc(0, -size * 1.02, size * 0.13, 0, Math.PI * 2); ctx.fill();
      // red nose
      ctx.fillStyle = "#e23b3b"; ctx.beginPath(); ctx.arc(0, -size * 0.8, size * 0.04, 0, Math.PI * 2); ctx.fill();
    } else if (chId === "lee") {
      // beret
      ctx.beginPath(); ctx.ellipse(0, -size * 0.95, size * 0.17, size * 0.07, -0.2, 0, Math.PI * 2); ctx.fill();
    } else if (chId === "mimi") {
      // bun + bow
      ctx.beginPath(); ctx.arc(0, -size * 1.0, size * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff7ab8";
      ctx.beginPath(); ctx.moveTo(-size * 0.1, -size * 0.98); ctx.lineTo(-size * 0.2, -size * 0.9); ctx.lineTo(-size * 0.08, -size * 0.92); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(size * 0.1, -size * 0.98); ctx.lineTo(size * 0.2, -size * 0.9); ctx.lineTo(size * 0.08, -size * 0.92); ctx.closePath(); ctx.fill();
    } else {
      // strongman headband
      ctx.fillStyle = "#c0392b"; ctx.fillRect(-size * 0.15, -size * 0.95, size * 0.3, size * 0.06);
    }
    ctx.restore();
  }

  function drawHUD(ctx, W, H, s, label) {
    text(ctx, s.character.name + " — " + label, 16, 24, 15, s.character.color, "left", true);
    text(ctx, "SCORE " + Math.round(s.totalScore), W - 16, 24, 15, C.ink, "right", true);
    text(ctx, "ACT " + (s.actIdx + 1) + "/" + D.acts.length, W / 2, 24, 13, C.dim);
  }

  function stepFx(dt) {
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
    parts = parts.filter(p => p.life > 0);
    if (parts.length > 300) parts.splice(0, parts.length - 300);
  }
  function drawParts(ctx) {
    for (const p of parts) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- acts ---------- */
  function drawJuggle(ctx, W, H, s, t) {
    const a = s.act, J = D.juggle;
    const cx = W / 2, baseY = H * 0.72, u = H / 420;
    drawChar(ctx, cx, baseY, 62 * u, s.character.color, "stand", t, s.character.id);
    for (const b of a.balls) {
      if (b.state === "air") {
        const y = baseY - (b.y / 4.5) * H * 0.42;
        const bx = cx + ((b.y * 37) % 50) - 25;
        FX.glow(ctx, bx, y, 12, "#ffd75e", 0.5);
        ctx.fillStyle = "#ffd75e";
        ctx.beginPath(); ctx.arc(bx, y, 10 * u, 0, 7); ctx.fill();
        ctx.strokeStyle = "#c8962e"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath(); ctx.arc(bx - 3 * u, y - 3 * u, 3 * u, 0, 7); ctx.fill();
      } else {
        // resting ball with shadow
        ctx.fillStyle = "#8a6a30";
        ctx.beginPath(); ctx.arc(cx, baseY - 6, 10 * u, 0, 7); ctx.fill();
        ctx.strokeStyle = "#5a4520"; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    text(ctx, "SPACE to toss a falling ball — " + Math.ceil(a.timeLeft) + "s", cx, H * 0.93, 16, C.dim);
  }

  function drawRope(ctx, W, H, s, t) {
    const a = s.act, R = D.rope;
    const cx = W / 2, ropeY = H * 0.42;
    // high wire between poles
    ctx.strokeStyle = "#8a8f98"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W * 0.12, ropeY - 20); ctx.lineTo(W * 0.88, ropeY - 20); ctx.stroke();
    // poles + guy wires
    ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(W * 0.12, ropeY + 60); ctx.lineTo(W * 0.12, ropeY - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.88, ropeY + 60); ctx.lineTo(W * 0.88, ropeY - 40); ctx.stroke();
    ctx.strokeStyle = "rgba(107,74,42,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W * 0.12, ropeY - 35); ctx.lineTo(W * 0.02, ropeY + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.88, ropeY - 35); ctx.lineTo(W * 0.98, ropeY + 10); ctx.stroke();
    // safety net below
    ctx.strokeStyle = "rgba(126,224,138,0.4)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const nx = W * 0.5 - W * 0.3 + i * W * 0.05;
      ctx.beginPath(); ctx.moveTo(nx, H * 0.72); ctx.quadraticCurveTo(nx + 8, H * 0.78, nx + 16, H * 0.72); ctx.stroke();
    }
    // walker tilts along rope
    const tiltX = cx + a.tilt * W * 0.18;
    drawChar(ctx, tiltX, ropeY - 22, 48, s.character.color, "stand", t, s.character.id);
    // balancing pole
    ctx.strokeStyle = "#d8cfc0"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(tiltX - 34, ropeY - 34); ctx.lineTo(tiltX + 34, ropeY - 34); ctx.stroke();
    ctx.fillStyle = "#8a6a30"; ctx.fillRect(tiltX - 4, ropeY - 38, 8, 8);
    // hearts
    for (let i = 0; i < R.hearts; i++)
      text(ctx, i < a.hearts ? "♥" : "♡", W * 0.12 + i * 30, 60, 22, i < a.hearts ? "#ff6a7a" : C.dim);
    // distance progress
    const pct = Math.min(1, a.dist / R.trackLen);
    ctx.fillStyle = "#3a2a4a"; ctx.fillRect(W * 0.3, H - 46, W * 0.4, 10);
    ctx.fillStyle = C.good; ctx.fillRect(W * 0.3, H - 46, W * 0.4 * pct, 10);
    text(ctx, Math.round(a.dist) + "m / " + R.trackLen + "m", W / 2, H - 60, 12, C.dim);
    text(ctx, "←/→ to balance · gusts ahead", cx, H * 0.93, 16, C.dim);
  }

  function drawCannon(ctx, W, H, s, t) {
    const a = s.act, Cn = D.cannon;
    const cx = W * 0.2, gy = H * 0.78;
    // cannon platform
    ctx.fillStyle = "#4a3a52";
    ctx.beginPath(); ctx.ellipse(cx, gy + 8, 90, 18, 0, 0, Math.PI * 2); ctx.fill();
    // barrel
    ctx.save(); ctx.translate(cx, gy); ctx.rotate(-a.angle * Math.PI / 180);
    ctx.fillStyle = C.cannon;
    ctx.beginPath();
    ctx.moveTo(-10, -20); ctx.lineTo(80, -14); ctx.lineTo(88, 0); ctx.lineTo(80, 14); ctx.lineTo(-10, 20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2e4a7a";
    ctx.fillRect(70, -17, 18, 34);
    ctx.fillStyle = "#1c2f4d";
    ctx.fillRect(86, -12, 8, 24);
    // muzzle flash during charge/fire
    if (a.phase === "charge" || a.phase === "flight") {
      FX.glow(ctx, 92, 0, 20 + a.power * 20, "#ffb347", 0.7);
      ctx.fillStyle = "#ffd75e";
      ctx.beginPath(); ctx.arc(92, 0, 6 + a.power * 8, 0, 7); ctx.fill();
    }
    ctx.restore();
    drawChar(ctx, cx - 16, gy - 60, 50, s.character.color, a.phase === "flight" ? "air" : "stand", t, s.character.id);
    // target rings with distance markers
    const tx = W * 0.68 + (Cn.targetDist / 25) * (W * 0.3);
    const ty = gy - 40;
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i === 0 ? "#ff6a55" : "rgba(255,106,85,0.4)"; ctx.lineWidth = i === 0 ? 4 : 2;
      ctx.beginPath(); ctx.arc(tx, ty, 26 + i * 12, 0, 7); ctx.stroke();
    }
    text(ctx, "TARGET " + Cn.targetDist + "m", tx, ty + 46, 13, "#ff6a55");
    // trajectory dots preview during aim
    if (a.phase === "aim") {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      for (let i = 1; i <= 8; i++) {
        const tt = i * 0.12, rad = a.angle * Math.PI / 180;
        const vx = Math.cos(rad) * Cn.muzzleV * 0.9, vy = -Math.sin(rad) * Cn.muzzleV * 0.9;
        const dx = vx * tt, dy = vy * tt + 0.5 * Cn.gravity * tt * tt;
        const sx = cx + dx * (W * 0.3), sy = gy - dy * (H * 0.22);
        if (sx > 0 && sx < W && sy > 0 && sy < H) ctx.fillRect(sx - 2, sy - 2, 4, 4);
      }
      text(ctx, "angle " + Math.round(a.angle) + "° — SPACE to charge, release to fire", W / 2, H * 0.93, 16, C.dim);
    } else if (a.phase === "charge") {
      ctx.fillStyle = "#3a2a4a"; ctx.fillRect(W / 2 - 160, H * 0.87, 320, 14);
      const pg = ctx.createLinearGradient(W / 2 - 160, 0, W / 2 + 160, 0);
      pg.addColorStop(0, "#7ee08a"); pg.addColorStop(0.7, "#ffd75e"); pg.addColorStop(1, "#ff6a55");
      ctx.fillStyle = pg; ctx.fillRect(W / 2 - 160, H * 0.87, 320 * (a.power / Cn.powerMax), 14);
      text(ctx, "RELEASE SPACE TO FIRE!", W / 2, H * 0.95, 16, "#ff9a3c", "center", true);
    } else {
      // flying performer
      const fx = cx + a.x * (W * 0.3), fy = gy - a.y * (H * 0.22);
      FX.glow(ctx, fx, fy, 16, s.character.color, 0.5);
      ctx.fillStyle = s.character.color;
      ctx.beginPath(); ctx.arc(fx, fy, 12, 0, 7); ctx.fill();
    }
    text(ctx, "attempts left: " + a.attempts, W - 16, 60, 14, C.dim, "right");
  }

  function drawTug(ctx, W, H, s, t) {
    const a = s.act, T = D.tug;
    const cy = H * 0.45, cx = W / 2;
    // mud pit
    ctx.fillStyle = "#4a3826";
    ctx.beginPath(); ctx.ellipse(cx, cy + 10, W * 0.42, H * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a4630";
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, W * 0.4, H * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    // rope with sag
    const pull = a.meter / T.meterMax;
    const sag = 14 - Math.abs(pull) * 8;
    ctx.strokeStyle = "#d8cfc0"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(W * 0.08, cy - sag); ctx.quadraticCurveTo(cx, cy + sag * 1.6, W * 0.92, cy - sag); ctx.stroke();
    // knot marker
    const kx = cx + pull * W * 0.22;
    ctx.fillStyle = "#8a2e2e";
    ctx.beginPath(); ctx.arc(kx, cy + sag * 0.7, 14, 0, 7); ctx.fill();
    ctx.strokeStyle = "#5a1c1c"; ctx.lineWidth = 2; ctx.stroke();
    // teams pulling
    for (let i = 0; i < 4; i++) {
      const lean = pull > 0 ? 0.15 : -0.15;
      drawChar(ctx, W * 0.26 + i * 34, cy + 34 + i * 4, 40, "#5aa7ff", "run", t + i, "lee");
      drawChar(ctx, W * 0.74 - i * 34, cy + 34 + i * 4, 40, "#ff6a55", "run", t + i * 0.7, "mimi");
    }
    // meter bar
    const mw = W * 0.5, mx = W * 0.25;
    ctx.fillStyle = "#2c1f3d"; ctx.fillRect(mx, H * 0.74, mw, 18);
    const mid = mx + mw / 2;
    if (pull >= 0) { ctx.fillStyle = C.tugP; ctx.fillRect(mid, H * 0.74, mw / 2 * pull, 18); }
    else { ctx.fillStyle = C.tugE; ctx.fillRect(mid + mw / 2 * pull, H * 0.74, mw / 2 * -pull, 18); }
    ctx.fillStyle = "#fff"; ctx.fillRect(mid - 2, H * 0.72, 4, 22);
    text(ctx, Math.ceil(a.timeLeft) + "s", W / 2, H * 0.14, 22, C.ink, "center", true);
    text(ctx, "ALTERNATE ← → fast — same side twice = penalty!", W / 2, H * 0.93, 16, C.dim);
  }

  function drawFire(ctx, W, H, s, t) {
    const a = s.act, F = D.firering;
    const gy = H * 0.78, px = W * 0.26;
    // fire rings approaching
    for (const r of a.rings) {
      const rx = px + (r.x / 14) * (W * 0.6);
      const ry = gy - 70;
      if (rx < -60 || rx > W + 60) continue;
      // flame body
      const flick = 1 + Math.sin(t * 20 + r.x * 5) * 0.08;
      const fg = ctx.createRadialGradient(rx, ry, 4, rx, ry, 50 * flick);
      fg.addColorStop(0, "rgba(255,220,120,0.9)");
      fg.addColorStop(0.4, "rgba(255,140,40,0.7)");
      fg.addColorStop(1, "rgba(200,40,10,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(rx, ry, 34 * flick, 52 * flick, 0, 0, Math.PI * 2); ctx.fill();
      // hoop
      ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(rx, ry, 30, 46, 0, 0, Math.PI * 2); ctx.stroke();
      // sparks
      for (let i = 0; i < 4; i++) {
        const sa = t * 8 + i * 1.7 + r.x;
        ctx.fillStyle = "rgba(255,200,80,0.8)";
        ctx.fillRect(rx + Math.cos(sa) * 36, ry - 20 + Math.sin(sa) * 50, 2, 2);
      }
    }
    // ground + performer
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(0, gy + 20, W, H - gy - 20);
    drawChar(ctx, px, gy + a.y * -0 + (a.y > 0 ? -a.y * H * 0.12 : 0), 52, s.character.color, a.phase === "air" ? "air" : "run", t, s.character.id);
    // jump arc hint
    if (a.phase === "air") {
      ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(px + 60, gy - a.vy * 8, 30, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.setLineDash([]);
    }
    text(ctx, a.results.join(" ") || "—", W / 2, H * 0.14, 20, C.ink, "center", true);
    text(ctx, "SPACE to jump through the fire rings — " + a.ringIdx + "/" + F.rings, W / 2, H * 0.93, 16, C.dim);
  }

  function render(ctx, view, s, screen) {
    const W = view.w(), H = view.h();
    const t = performance.now() / 1000;
    const dt = 1 / 60;
    stepFx(dt);

    // score-change particle burst
    if (s && s.act && lastScore >= 0 && s.act.score > lastScore) {
      burst(W / 2, H * 0.3, "#ffd75e", 10);
    }
    if (s && s.act) lastScore = s.act.score;

    drawTent(ctx, W, H, t);
    drawCrowd(ctx, W, H, s && s.act ? s.act.score : 0, t);

    if (screen === "char") {
      text(ctx, D.title.toUpperCase(), W / 2, H * 0.18, 46, C.ring, "center", true);
      text(ctx, "choose your performer", W / 2, H * 0.25, 18, C.dim);
      D.characters.forEach((ch, i) => {
        const x = W * (0.2 + i * 0.2), y = H * 0.58;
        const sel = screen._sel === i;
        // spotlight on selected
        if (sel) {
          const g = ctx.createRadialGradient(x, y - 60, 10, x, y - 60, 90);
          g.addColorStop(0, "rgba(255,230,160,0.25)"); g.addColorStop(1, "rgba(255,230,160,0)");
          ctx.fillStyle = g; ctx.fillRect(x - 100, y - 180, 200, 240);
        }
        drawChar(ctx, x, y, 74, ch.color, "stand", t, ch.id);
        text(ctx, ch.name, x, y + 36, 19, ch.color, "center", true);
        text(ctx, ch.perk, x, y + 58, 12, C.dim);
        if (sel) {
          ctx.strokeStyle = ch.color; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(x, y - 34, 52, 0, Math.PI * 2); ctx.stroke();
        }
      });
      text(ctx, "←/→ choose · SPACE to start the show", W / 2, H * 0.88, 16, C.dim);
      drawParts(ctx);
      FX.vignette(ctx, W, H, 0.4);
      return;
    }

    if (s.status === "won") {
      drawCrowd(ctx, W, H, 100, t);
      text(ctx, "THE SHOW IS OVER", W / 2, H * 0.2, 38, C.ring, "center", true);
      text(ctx, "Rating: " + s.rating, W / 2, H * 0.3, 26, "#ffe9a0", "center", true);
      text(ctx, "Final score: " + Math.round(s.totalScore), W / 2, H * 0.38, 21, C.ink);
      text(ctx, "R to run it back", W / 2, H * 0.85, 16, C.dim);
      drawParts(ctx);
      FX.vignette(ctx, W, H, 0.4);
      return;
    }

    const a = s.act;
    if (!a) { FX.vignette(ctx, W, H, 0.4); return; }
    const label = a.def.name + " — crowd meter will judge your score";
    drawHUD(ctx, W, H, s, label);
    switch (a.def.id) {
      case "juggle":   drawJuggle(ctx, W, H, s, t); break;
      case "rope":     drawRope(ctx, W, H, s, t); break;
      case "cannon":   drawCannon(ctx, W, H, s, t); break;
      case "tug":      drawTug(ctx, W, H, s, t); break;
      case "firering": drawFire(ctx, W, H, s, t); break;
    }
    // crowd meter
    const crowd = a.done ? a.crowd : Math.min(100, a.score / (a.def.par || 1) * 100);
    ctx.fillStyle = "#2c1f3d"; ctx.fillRect(W / 2 - 130, H - 30, 260, 14);
    ctx.fillStyle = crowd > 60 ? C.good : crowd > 30 ? "#e8c96a" : C.bad;
    ctx.fillRect(W / 2 - 130, H - 30, 260 * crowd / 100, 14);
    ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 1;
    ctx.strokeRect(W / 2 - 130, H - 30, 260, 14);
    text(ctx, "CROWD", W / 2 - 140, H - 23, 10, C.dim, "right");

    drawParts(ctx);
    FX.vignette(ctx, W, H, 0.4);
  }

  root.GF_RENDER = { init, render };
})(typeof window !== "undefined" ? window : globalThis);
