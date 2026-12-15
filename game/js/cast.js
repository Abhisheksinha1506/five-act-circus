'use strict';
/**
 * Jointed cartoon people for side-view games. Needs fx.js. Drawing only.
 * A person is about 110 units tall at scale 1, feet at (0, 0), y down.
 */
(function (root) {
  const INK = '#1c1024';

  /** Limb of two bones of length `len` from (x0,y0) towards (x1,y1); `bend` picks the side the joint points to. */
  function limb(ctx, x0, y0, x1, y1, len, bend, width, color, ink) {
    let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
    const reach = len * 2 - 0.5;
    if (d > reach) { x1 = x0 + dx / d * reach; y1 = y0 + dy / d * reach; dx = x1 - x0; dy = y1 - y0; d = reach; }
    const h = Math.sqrt(Math.max(0, len * len - d * d / 4)) * bend, jx = (x0 + x1) / 2 - dy / d * h, jy = (y0 + y1) / 2 + dx / d * h;
    for (const [w, c] of [[width + 4.5, ink], [width, color]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(jx, jy, (jx * 2 + x1) / 3, (jy * 2 + y1) / 3); ctx.lineTo(x1, y1); ctx.stroke();
    }
    return { x: x1, y: y1 };
  }

  function hair(ctx, look, back) {
    const c = look.hair || '#4a2a1c', R = 17;
    ctx.fillStyle = c;
    if (back) {
      if (look.style === 'long') { FX.box(ctx, -R - 5, -12, R * 1.15, 44, 10); FX.ink(ctx, c, 2.4, INK); }
      if (look.style === 'bun') { FX.disc(ctx, -11, -17, 9); FX.ink(ctx, c, 2.4, INK); }
      if (look.style === 'clown') for (const [x, y, r] of [[-17, -4, 10], [15, -6, 8], [-14, 7, 8]]) { FX.disc(ctx, x, y, r); FX.ink(ctx, c, 2.4, INK); }
      return;
    }
    if (look.style === 'bald' || look.style === 'clown') return;
    ctx.beginPath(); ctx.moveTo(-R - 0.5, 3); ctx.quadraticCurveTo(-R - 3, -R - 4, 2, -R - 3); ctx.quadraticCurveTo(R + 2, -R - 1, R, -6); ctx.quadraticCurveTo(8, -14, 0, -11); ctx.quadraticCurveTo(-11, -9, -12, 3); ctx.closePath(); FX.ink(ctx, c, 2.4, INK);
  }

  function hat(ctx, look, t) {
    const c = look.hatColor || look.top;
    if (look.hat === 'top') { FX.poly(ctx, [-13, -14, -15, -42, 15, -42, 12, -14]); FX.ink(ctx, c, 2.6, INK); ctx.fillStyle = look.trim; ctx.fillRect(-12.6, -22, 25, 6); FX.box(ctx, -22, -17, 44, 6, 3); FX.ink(ctx, c, 2.6, INK); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-10, -39, 4, 16); }
    else if (look.hat === 'cone') { FX.poly(ctx, [-11, -14, 1, -44, 12, -14]); FX.ink(ctx, c, 2.6, INK); FX.disc(ctx, 1, -44, 5); FX.ink(ctx, look.trim, 2.2, INK); for (const y of [-21, -29]) { FX.disc(ctx, 1, y, 2.4); ctx.fillStyle = look.trim; ctx.fill(); } }
    else if (look.hat === 'feather') { const s = Math.sin(t * 3) * 2; ctx.beginPath(); ctx.moveTo(-4, -16); ctx.quadraticCurveTo(-18 + s, -34, -8 + s, -48); ctx.quadraticCurveTo(4 + s, -34, 2, -16); ctx.closePath(); FX.ink(ctx, look.trim, 2.4, INK); ctx.beginPath(); ctx.moveTo(-17, -8); ctx.quadraticCurveTo(0, -24, 17, -8); ctx.lineTo(16, -13); ctx.quadraticCurveTo(0, -28, -16, -13); ctx.closePath(); FX.ink(ctx, c, 2.2, INK); }
    else if (look.hat === 'cap') { ctx.beginPath(); ctx.arc(0, -6, 18, Math.PI * 1.02, -0.06); ctx.closePath(); FX.ink(ctx, c, 2.6, INK); FX.box(ctx, 8, -10, 20, 6, 3); FX.ink(ctx, c, 2.4, INK); }
  }

  /** Head centred on (0, 0). mood: 'smile' | 'open' | 'worried' | 'effort'. */
  function head(ctx, look, o) {
    const skin = look.skin || '#ffd2a8', t = o.t || 0;
    hair(ctx, look, true); FX.disc(ctx, 0, 0, 17, 16.5); FX.ink(ctx, skin, 2.6, INK); FX.disc(ctx, 8, 6, 4, 2.6); ctx.fillStyle = 'rgba(255,90,90,.35)'; ctx.fill();
    const shut = o.mood === 'effort' || (t + (look.seed || 0)) % 3.3 < 0.12;
    if (look.style === 'clown') { FX.disc(ctx, 7, -3, 10, 8); ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    for (const x of [1.5, 11]) { if (shut) { ctx.beginPath(); ctx.moveTo(x - 2.6, -3); ctx.lineTo(x + 2.6, -2); ctx.stroke(); } else { FX.disc(ctx, x, -2.5, 2.3, 3.2); ctx.fillStyle = INK; ctx.fill(); FX.disc(ctx, x + 0.8, -3.6, 0.9); ctx.fillStyle = '#fff'; ctx.fill(); } }
    const lift = o.mood === 'worried' ? 2.5 : 0; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-2, -9 + lift); ctx.lineTo(4, -9.5 - lift * 0.5); ctx.moveTo(8, -9.5 - lift * 0.5); ctx.lineTo(13.5, -8.6 + lift); ctx.stroke();
    if (look.style === 'clown') { FX.disc(ctx, 8, 2, 4.6); FX.ink(ctx, '#ff3c4c', 2, INK); } else { ctx.beginPath(); ctx.arc(7.5, 1.8, 2, -0.6, 1.7); ctx.stroke(); }
    ctx.beginPath(); if (o.mood === 'open') { ctx.ellipse(6, 9.4, 4.6, 3.8, 0, 0, FX.TAU); FX.ink(ctx, '#8a1c34', 1.8, INK); } else { if (o.mood === 'worried') ctx.arc(6, 13, 4.4, Math.PI * 1.2, Math.PI * 1.8); else ctx.arc(6, 5.6, 5, 0.35, Math.PI - 0.6); ctx.stroke(); }
    if (look.moustache) { ctx.beginPath(); ctx.moveTo(7, 5.6); ctx.quadraticCurveTo(1, 8, -3, 4); ctx.quadraticCurveTo(2, 4.4, 7, 3.4); ctx.quadraticCurveTo(12, 4.4, 16.5, 3); ctx.quadraticCurveTo(13, 8, 7, 5.6); ctx.closePath(); FX.ink(ctx, look.hair || INK, 1.4, INK); }
    hair(ctx, look, false); hat(ctx, look, t);
  }

  /**
   * Draws a person with feet at (x, y).
   * look: { skin, hair, style: 'short'|'long'|'bun'|'bald'|'clown', hat: 'top'|'cone'|'feather'|'cap', hatColor, top, pants, shoes, trim, tails, moustache, seed }
   * o: { t, scale, dir: 1|-1, rot, crouch (0..1), mood, hands: [[x,y],[x,y]], feet: [[x,y],[x,y]], tilt }
   * Hands are measured from the shoulders, feet from the ground point; the first entry of each is the far side.
   * Returns the hand positions in the caller's coordinates.
   */
  function person(ctx, x, y, look, o) {
    const t = o.t || 0, k = o.scale || 1, dir = o.dir || 1, rot = o.rot || 0, bob = Math.sin(t * 2.4 + (look.seed || 0)) * 0.7, low = (o.crouch || 0) * 16;
    const hip = -42 + low, neck = -73 + low * 1.25 + bob, hands = o.hands || [[-16, 26], [18, 26]], feet = o.feet || [[-9, 0], [9, 0]], lean = o.tilt || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * k, k); ctx.rotate(rot * dir);
    const sx = lean * 14, arm = i => { const e = limb(ctx, sx + (i ? 9 : -9), neck + 7, sx + (i ? 9 : -9) + hands[i][0], neck + 7 + hands[i][1], 19, i ? -1 : 1, 8, look.sleeve || look.top, INK); FX.disc(ctx, e.x, e.y, 5.6); FX.ink(ctx, look.gloves || look.skin || '#ffd2a8', 2.2, INK); return e; };
    const leg = i => { const e = limb(ctx, i ? 6 : -6, hip, feet[i][0], feet[i][1] - 5, 22, -1, 10, look.pants, INK), big = look.style === 'clown' ? 1.45 : 1; FX.box(ctx, e.x - 7, e.y - 2.6, 18 * big, 9, 4.5); FX.ink(ctx, look.shoes || '#3a2430', 2.4, INK); };
    const a = arm(0); leg(0); leg(1);
    if (look.tails) { const s = Math.sin(t * 2.6) * 2; FX.poly(ctx, [-13, hip - 6, -19 + s, hip + 25, -9 + s, hip + 22, -3, hip + 2]); FX.ink(ctx, look.top, 2.4, INK); }
    ctx.beginPath(); ctx.moveTo(sx - 12, neck + 1); ctx.quadraticCurveTo(sx, neck - 3, sx + 12, neck + 1); ctx.lineTo(12, hip + 4); ctx.quadraticCurveTo(0, hip + 8, -12, hip + 4); ctx.closePath(); FX.ink(ctx, look.top, 2.6, INK);
    if (look.style === 'clown') { for (let i = 0; i < 3; i++) { FX.disc(ctx, 3, neck + 10 + i * 9, 3.2); FX.ink(ctx, look.trim, 1.6, INK); } for (let i = 0; i < 6; i++) { FX.disc(ctx, sx - 13 + i * 5.2, neck + 1 + (i % 2) * 2, 4.6); FX.ink(ctx, '#fff', 1.6, INK); } }
    else if (look.tails) { FX.poly(ctx, [sx - 1, neck, sx + 10, neck + 1, 7, hip - 4, 2, hip - 4]); FX.ink(ctx, '#fff8e8', 1.6, INK); FX.poly(ctx, [sx + 4, neck + 4, sx - 1, neck + 1, sx - 1, neck + 7]); FX.poly(ctx, [sx - 1, neck + 1, sx + 10, neck + 7, sx + 10, neck + 1, sx - 1, neck + 7]); FX.ink(ctx, look.trim, 1.4, INK); }
    else { ctx.fillStyle = look.trim; ctx.fillRect(-11.5, hip - 3, 23, 5); if (look.star) { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7, q = i / 10 * FX.TAU - Math.PI / 2; pts.push(3 + sx * 0.5 + Math.cos(q) * r, (neck + hip) / 2 - 1 + Math.sin(q) * r); } FX.poly(ctx, pts); ctx.fill(); } }
    ctx.save(); ctx.translate(sx * 1.25 + 1, neck - 14); ctx.rotate(lean * 0.3); head(ctx, look, o); ctx.restore();
    const b = arm(1); ctx.restore();
    const c = Math.cos(rot * dir), s = Math.sin(rot * dir), out = e => ({ x: x + (e.x * c - e.y * s) * k * dir, y: y + (e.x * s + e.y * c) * k });
    return [out(a), out(b)];
  }

  root.CAST = { INK, person, head, limb };
})(window);
