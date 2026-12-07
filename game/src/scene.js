// The painted workshop, drawn entirely in code: dusk light through the
// window, the workbench and its drawer, the shelf with the oil can and the
// music box, the grandfather clock, and Maren herself. No external art.
import { VIEW_W, VIEW_H, SCENE_H, PALETTE } from './config.js';
import { PHASE } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWallAndFloor(ctx, state) {
  // Wall: warm plum-brown, darker toward the top where dusk gathers.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#3d2a20');
  wall.addColorStop(0.7, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  // Wainscot rail.
  ctx.fillStyle = '#2c1c12';
  ctx.fillRect(0, 392, VIEW_W, 10);
  // Floorboards.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 402, VIEW_W, SCENE_H - 402);
  ctx.strokeStyle = PALETTE.floorDark;
  ctx.lineWidth = 2;
  for (let y = 430; y < SCENE_H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = 90; x < VIEW_W; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 402);
    ctx.lineTo(x - 24, SCENE_H);
    ctx.stroke();
  }
  // Warm rug under the workbench.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(420, 520, 260, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(420, 520, 232, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, state) {
  const x = 56, y = 76, w = 208, h = 236;
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.duskTop);
  sky.addColorStop(0.55, PALETTE.duskMid);
  sky.addColorStop(1, PALETTE.duskLow);
  ctx.fillStyle = sky;
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  // Stars (fixed per seed) and a low moon.
  ctx.fillStyle = '#ffe9b0';
  for (const s of state.stars) {
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(216, 130, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0c896';
  ctx.beginPath();
  ctx.arc(208, 124, 5, 0, Math.PI * 2);
  ctx.arc(222, 138, 4, 0, Math.PI * 2);
  ctx.fill();
  // Rooftops of the town, dark against the dusk.
  ctx.fillStyle = '#241627';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h - 8);
  ctx.lineTo(x + 60, y + h - 70);
  ctx.lineTo(x + 110, y + h - 44);
  ctx.lineTo(x + 150, y + h - 78);
  ctx.lineTo(x + 200, y + h - 8);
  ctx.closePath();
  ctx.fill();
  // On the win screen the town windows light up.
  if (state.screen === 'win') {
    ctx.fillStyle = '#ffd97a';
    for (const [lx, ly] of [[96, 268], [140, 252], [196, 262], [228, 246]]) {
      ctx.fillRect(lx, ly, 10, 12);
    }
  }
  // Window frame and crossbars.
  ctx.strokeStyle = '#2c1c12';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = '#2c1c12';
  ctx.fillRect(x - 10, y + h, w + 20, 14);
}

function drawCat(ctx, state) {
  // Miso, asleep on the windowsill — a curled ginger cat, tail wrapped round.
  const cx = 168, cy = 318;
  const asleep = !state.catAwake || state.t > state.catUntil;
  ctx.fillStyle = '#c97e3a';
  // Curled body.
  ctx.beginPath();
  ctx.ellipse(cx, cy, 52, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head, resting on paws.
  ctx.beginPath();
  ctx.arc(cx + 44, cy - 6, 17, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(cx + 32, cy - 18);
  ctx.lineTo(cx + 36, cy - 32);
  ctx.lineTo(cx + 44, cy - 20);
  ctx.moveTo(cx + 48, cy - 21);
  ctx.lineTo(cx + 54, cy - 33);
  ctx.lineTo(cx + 58, cy - 19);
  ctx.fill();
  // Tail curled round the body.
  ctx.strokeStyle = '#c97e3a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 6, cy + 2, 34, Math.PI * 0.15, Math.PI * 0.9);
  ctx.stroke();
  // Stripes.
  ctx.strokeStyle = '#a86428';
  ctx.lineWidth = 3;
  for (const sx of [-24, -8, 8]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx, cy - 18);
    ctx.lineTo(cx + sx, cy - 6);
    ctx.stroke();
  }
  if (asleep) {
    // Closed eye: a soft curve. And a floating "Z".
    ctx.strokeStyle = '#5a3b21';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + 48, cy - 8, 5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.fillStyle = '#f7ead0';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('z', cx + 78, cy - 34 - Math.sin(state.t * 1.4) * 3);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('z', cx + 92, cy - 52 - Math.sin(state.t * 1.4 + 1) * 3);
  } else {
    // One green eye open, unimpressed.
    ctx.fillStyle = '#7fae4c';
    ctx.beginPath();
    ctx.arc(cx + 50, cy - 8, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(cx + 50, cy - 8, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShelf(ctx, state) {
  // The shelf board, above the workbench and clear of the window.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(292, 156, 308, 12);
  ctx.fillStyle = '#2c1c12';
  ctx.fillRect(292, 168, 308, 4);
  // Oil can, unless it is in your pocket.
  if (!state.inventory.oil) {
    const ox = 340, oy = 118;
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.ellipse(ox, oy + 22, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(ox - 26, oy - 2, 52, 26);
    ctx.beginPath();
    ctx.moveTo(ox + 22, oy + 2);
    ctx.lineTo(ox + 44, oy - 14);
    ctx.lineTo(ox + 48, oy - 8);
    ctx.lineTo(ox + 26, oy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillRect(ox - 8, oy - 14, 16, 14);
    ctx.fillStyle = '#8a6a1f';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('OIL', ox - 10, oy + 14);
  }
  // Music box: a small inlaid box with a brass crank.
  const mx = 520, my = 124;
  ctx.fillStyle = '#6d2f3e';
  roundRect(ctx, mx - 26, my, 52, 30, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2;
  roundRect(ctx, mx - 26, my, 52, 30, 5);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mx + 26, my + 15);
  ctx.lineTo(mx + 40, my + 15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx + 40, my + 15, 7, 0, Math.PI * 2);
  ctx.stroke();
  // Music notes drift up while it plays.
  if (state.musicPlaying && state.t < state.musicUntil) {
    ctx.fillStyle = '#f2c96b';
    ctx.font = 'bold 22px Georgia, serif';
    const bob = Math.sin(state.t * 3) * 4;
    ctx.fillText('♪', mx + 52, my - 8 + bob);
    ctx.fillText('♫', mx + 66, my - 22 - bob);
  }
}

function drawWorkbench(ctx, state) {
  // Bench top and legs.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(150, 420, 420, 22);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(168, 442, 18, 110);
  ctx.fillRect(534, 442, 18, 110);
  // The drawer: front panel, brass knob, and a sliver of blue cloth when the
  // key is still inside (a hint for the eye).
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(176, 428, 208, 96);
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.strokeRect(176, 428, 208, 96);
  ctx.strokeRect(188, 440, 184, 72);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(280, 476, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(277, 473, 3, 0, Math.PI * 2);
  ctx.fill();
  if (!state.inventory.key && state.phase >= PHASE.TOLD) {
    // A corner of blue cloth peeks from the drawer — the key's hiding place.
    ctx.fillStyle = '#3f6fb5';
    ctx.beginPath();
    ctx.moveTo(196, 440);
    ctx.lineTo(228, 440);
    ctx.lineTo(214, 462);
    ctx.closePath();
    ctx.fill();
  }
  // Tools on the bench: a hammer, screwdrivers, a brass gear, a lantern.
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(430, 396, 10, 24);
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(424, 386, 22, 12);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(480, 408, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(480, 408, 5, 0, Math.PI * 2);
  ctx.fill();
  // Lantern, the warm light of the scene.
  const lx = 520, ly = 372;
  ctx.fillStyle = '#2c1c12';
  ctx.fillRect(lx - 4, ly - 8, 8, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lx - 14, ly, 28, 34);
  const glow = ctx.createRadialGradient(lx, ly + 18, 4, lx, ly + 18, 120);
  glow.addColorStop(0, 'rgba(255, 179, 71, 0.55)');
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly + 18, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.fillRect(lx - 9, ly + 6, 18, 22);
}

function clockHands(state) {
  // The town clock stopped at 11:58. After winding it ticks; at the win it
  // stands at midnight.
  if (state.screen === 'win' || state.phase >= PHASE.HANDS_SET) return { h: 0, m: 0 };
  if (state.phase >= PHASE.WOUND && state.woundAt !== null) {
    const passed = Math.min(115, Math.max(0, state.t - state.woundAt));
    const minutes = 58 + passed / 60;
    return { h: 11 + minutes / 60, m: minutes % 60 };
  }
  return { h: 11 + 58 / 60, m: 58 };
}

function drawClock(ctx, state) {
  const x = 1008, y = 128, w = 176, ch = 428;
  // Case.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y, w, ch, 10);
  ctx.fill();
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, ch, 10);
  ctx.stroke();
  // Hood and face.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 14, y + 14, w - 28, 150);
  const cx = x + w / 2, cy = y + 88, r = 62;
  const face = state.screen === 'win' ? '#fff3c9' : PALETTE.cream;
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  // Numerals.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n += 1) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14));
  }
  // Hands.
  const { h, m } = clockHands(state);
  const hand = (angle, len, width) => {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    ctx.stroke();
  };
  hand(((h % 12) / 12) * Math.PI * 2 - Math.PI / 2, 32, 6);
  hand((m / 60) * Math.PI * 2 - Math.PI / 2, 48, 4);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Pendulum window: the brass pendulum swings once the clock is wound.
  ctx.fillStyle = '#2c1c12';
  roundRect(ctx, x + 38, y + 190, w - 76, 200, 8);
  ctx.fill();
  if (state.phase >= PHASE.WOUND || state.screen === 'win') {
    const swing = Math.sin(state.t * 2.4) * 0.35;
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, y + 200);
    ctx.lineTo(cx + Math.sin(swing) * 52, y + 200 + Math.cos(swing) * 120);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(swing) * 52, y + 200 + Math.cos(swing) * 120, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Still: the pendulum hangs dead at the centre.
    ctx.strokeStyle = '#6b5a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, y + 200);
    ctx.lineTo(cx, y + 320);
    ctx.stroke();
    ctx.fillStyle = '#6b5a3a';
    ctx.beginPath();
    ctx.arc(cx, y + 320, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  // The bell on top — it rings at midnight.
  const ring = state.screen === 'win' ? Math.sin(state.t * 14) * 0.12 : 0;
  ctx.save();
  ctx.translate(cx, y - 6);
  ctx.rotate(ring);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 0, 26, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.fillRect(-4, -30, 8, 8);
  ctx.restore();
  // Winding hole, with a keyhole glint once the key is yours.
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(cx, y + 420, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.inventory.key) {
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(cx, y + 420, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMaren(ctx, state) {
  const m = state.maren;
  const bob = m.walking ? Math.abs(Math.sin(m.walkPhase)) * 4 : Math.sin(state.t * 1.2) * 1.2;
  const x = m.x, feet = m.y - bob;
  const dir = m.facing;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, m.y + 4, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dress: teal, floor-length, with a cream apron.
  ctx.fillStyle = PALETTE.marenDress;
  ctx.beginPath();
  ctx.moveTo(x - 26, feet);
  ctx.lineTo(x - 18, feet - 118);
  ctx.lineTo(x + 18, feet - 118);
  ctx.lineTo(x + 26, feet);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e6c8';
  ctx.beginPath();
  ctx.moveTo(x - 14, feet - 6);
  ctx.lineTo(x - 11, feet - 96);
  ctx.lineTo(x + 11, feet - 96);
  ctx.lineTo(x + 14, feet - 6);
  ctx.closePath();
  ctx.fill();
  // Shawl over the shoulders.
  ctx.fillStyle = PALETTE.marenShawl;
  ctx.beginPath();
  ctx.moveTo(x - 24, feet - 108);
  ctx.quadraticCurveTo(x, feet - 138, x + 24, feet - 108);
  ctx.lineTo(x + 16, feet - 96);
  ctx.quadraticCurveTo(x, feet - 118, x - 16, feet - 96);
  ctx.closePath();
  ctx.fill();
  // Arms: one rests on the hip, the other holds a tiny gear when winding.
  ctx.strokeStyle = PALETTE.marenDress;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, feet - 108);
  ctx.lineTo(x - 30, feet - 78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 18, feet - 108);
  ctx.lineTo(x + 28, feet - 82);
  ctx.stroke();
  // Head, grey bun, and her round spectacles.
  ctx.fillStyle = PALETTE.marenSkin;
  ctx.beginPath();
  ctx.arc(x, feet - 138, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.marenHair;
  ctx.beginPath();
  ctx.arc(x, feet - 152, 14, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, feet - 158, 8, 0, Math.PI * 2);
  ctx.fill();
  // Spectacles.
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 7 + dir * 2, feet - 140, 5.5, 0, Math.PI * 2);
  ctx.arc(x + 7 + dir * 2, feet - 140, 5.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 2 + dir * 2, feet - 140);
  ctx.lineTo(x + 2 + dir * 2, feet - 140);
  ctx.stroke();
  // A warm smile.
  ctx.strokeStyle = '#7a4a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + dir * 2, feet - 130, 5, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // Walking feet: two little shoes alternating.
  if (m.walking) {
    const s = Math.sin(m.walkPhase);
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.ellipse(x - 10 + s * 8, feet - 2, 8, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 10 - s * 8, feet - 2, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDust(ctx, state) {
  ctx.fillStyle = '#ffe9b0';
  for (const mo of state.motes) {
    const drift = Math.sin(state.t * mo.s + mo.x) * 6;
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(state.t * mo.s * 2 + mo.y);
    ctx.beginPath();
    ctx.arc(mo.x + drift, mo.y, mo.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Paint the whole scene: room, window, cat, shelf, bench, clock, Maren, dust. */
export function drawScene(ctx, state) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#241a14';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawWallAndFloor(ctx, state);
  drawWindow(ctx, state);
  drawCat(ctx, state);
  drawShelf(ctx, state);
  drawWorkbench(ctx, state);
  drawClock(ctx, state);
  drawMaren(ctx, state);
  drawDust(ctx, state);
}
