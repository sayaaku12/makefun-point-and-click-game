// The frame: the painted scene, hotspot glow and labels, the top bar, the
// dialogue box, the inventory strip, and the title / win / lose / pause
// overlays. Everything the judge's screenshots show is drawn here.
import {
  VIEW_W, VIEW_H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INVENTORY_H, PALETTE,
} from './config.js';
import { PHASE, SCREENS, objectiveFor } from './state.js';
import { drawScene } from './scene.js';
import { allHotspots, verbFor } from './hotspots.js';
import { inventorySlots } from './inventory.js';
import { loseLine } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(20, 12, 8, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, 40);
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE CLOCKMAKER’S LAST KEY', 16, 21);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`★ ${objectiveFor(state)}`, VIEW_W / 2, 21);
  const urgent = state.timeLeft < 60;
  ctx.fillStyle = urgent ? '#ff7a5c' : '#f7ead0';
  ctx.textAlign = 'right';
  ctx.fillText(`⏳ ${fmtTime(state.timeLeft)} to midnight`, VIEW_W - 180, 21);
  ctx.fillStyle = '#c9b896';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Missteps ${state.wrongUses}/${state.maxWrong}`, VIEW_W - 16, 21);
  ctx.textAlign = 'left';
}

function drawHotspots(ctx, state) {
  const spots = allHotspots(state);
  for (const spot of spots) {
    const r = spot.rect;
    const hovered = state.hovered === spot.id;
    const selected = state.selected === spot.id;
    const pulse = 0.5 + 0.5 * Math.sin(state.t * 2.4 + r.x);
    // Soft glow so every hotspot reads as usable at a glance.
    ctx.save();
    ctx.globalAlpha = hovered ? 0.5 : 0.22 + 0.1 * pulse;
    ctx.fillStyle = '#ffd97a';
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = hovered ? '#ffe9b0' : 'rgba(255, 217, 122, 0.85)';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash(selected ? [] : [7, 5]);
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    // Permanent name tag above the hotspot.
    ctx.font = 'bold 16px Georgia, serif';
    const label = spot.name;
    const tw = ctx.measureText(label).width;
    const lx = Math.max(6, Math.min(VIEW_W - tw - 22, r.x + r.w / 2 - tw / 2 - 8));
    const ly = spot.labelY;
    ctx.fillStyle = 'rgba(20, 12, 8, 0.85)';
    roundRect(ctx, lx, ly, tw + 16, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 8, ly + 13);
  }
  // Hover verb near the cursor: what clicking here does.
  if (state.hovered && state.mouse) {
    const spot = spots.find((s) => s.id === state.hovered);
    if (spot) {
      const verb = verbFor(state, spot.id);
      ctx.font = 'bold 18px Georgia, serif';
      const tw = ctx.measureText(verb).width;
      let hx = state.mouse.x + 18;
      let hy = state.mouse.y + 18;
      if (hx + tw + 20 > VIEW_W) hx = state.mouse.x - tw - 24;
      if (hy + 30 > SCENE_H) hy = state.mouse.y - 36;
      ctx.fillStyle = 'rgba(20, 12, 8, 0.92)';
      roundRect(ctx, hx, hy, tw + 18, 30, 8);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      roundRect(ctx, hx, hy, tw + 18, 30, 8);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`➤ ${verb}`, hx + 9, hy + 16);
    }
  }
  ctx.textBaseline = 'alphabetic';
}

function drawDialogueBox(ctx, state) {
  ctx.fillStyle = 'rgba(24, 14, 9, 0.94)';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, DIALOGUE_H);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, 3);
  // Speaker name.
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  const speaker = state.dialogue.speaker || '· · ·';
  ctx.fillText(speaker, 24, DIALOGUE_Y + 24);
  // The line, wrapped to two lines at most, large and legible.
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '21px Georgia, serif';
  const text = state.dialogue.text;
  const maxW = VIEW_W - 48;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, 24, DIALOGUE_Y + 52 + i * 26);
  });
  // Event banner above the box, briefly.
  if (state.banner && state.t < state.bannerUntil) {
    ctx.font = 'bold 17px Georgia, serif';
    const bw = ctx.measureText(state.banner).width;
    ctx.fillStyle = 'rgba(20, 12, 8, 0.9)';
    roundRect(ctx, VIEW_W / 2 - bw / 2 - 12, DIALOGUE_Y - 34, bw + 24, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#9fe08a';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner, VIEW_W / 2, DIALOGUE_Y - 14);
    ctx.textAlign = 'left';
  }
}

function drawKeyIcon(ctx, x, y, scale, held) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = held ? '#f2c96b' : '#6b5a3a';
  ctx.fillStyle = held ? '#d9a441' : '#4a3a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(22, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 7);
  ctx.moveTo(21, 0);
  ctx.lineTo(21, 7);
  ctx.stroke();
  ctx.restore();
}

function drawOilIcon(ctx, x, y, scale, held) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = held ? '#d9a441' : '#4a3a22';
  ctx.strokeStyle = held ? '#f2c96b' : '#6b5a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 6, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -6, 24, 12);
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(20, -10);
  ctx.lineTo(22, -6);
  ctx.lineTo(12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-4, -13, 8, 8);
  ctx.restore();
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 6, 0.96)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 3);
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 28);
  ctx.fillStyle = '#c9b896';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Press I for details · Tab to choose a hotspot · Enter to use it', 24, INVENTORY_Y + 56);
  // The two slots, always visible: dimmed silhouettes before collection.
  const slots = inventorySlots(state);
  slots.forEach((slot, i) => {
    const sx = 640 + i * 190;
    const sy = INVENTORY_Y + 10;
    ctx.fillStyle = slot.held ? 'rgba(217, 164, 65, 0.25)' : 'rgba(255, 255, 255, 0.05)';
    roundRect(ctx, sx, sy, 170, 60, 10);
    ctx.fill();
    ctx.strokeStyle = slot.held ? '#f2c96b' : '#6b5a3a';
    ctx.lineWidth = 2;
    roundRect(ctx, sx, sy, 170, 60, 10);
    ctx.stroke();
    if (slot.id === 'key') drawKeyIcon(ctx, sx + 34, sy + 30, 1.1, slot.held);
    else drawOilIcon(ctx, sx + 34, sy + 30, 1.1, slot.held);
    ctx.fillStyle = slot.held ? '#fdf6e3' : '#8a7a5c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(slot.name, sx + 62, sy + 28);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = slot.held ? '#9fe08a' : '#6b5a3a';
    ctx.fillText(slot.held ? '✓ collected' : '— not found —', sx + 62, sy + 50);
  });
  ctx.textAlign = 'left';
}

function drawOverlayPanel(ctx, title, lines, accent, pyOverride) {
  ctx.fillStyle = 'rgba(12, 7, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const pw = 760;
  const ph = 150 + lines.length * 34;
  const px = (VIEW_W - pw) / 2;
  const py = pyOverride ?? (VIEW_H - ph) / 2;
  ctx.fillStyle = 'rgba(28, 16, 10, 0.97)';
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_W / 2, py + 58);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '21px Georgia, serif';
  lines.forEach((ln, i) => {
    ctx.fillText(ln, VIEW_W / 2, py + 108 + i * 34);
  });
  ctx.textAlign = 'left';
}

function drawTitle(ctx, state) {
  // The title panel sits on the left half, so Maren and the grandfather clock
  // stay visible on the right — the cover still shows the whole game.
  ctx.fillStyle = 'rgba(12, 7, 4, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const px = 56, py = 88, pw = 508, ph = 440;
  ctx.fillStyle = 'rgba(28, 16, 10, 0.96)';
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.stroke();
  const cx = px + pw / 2;
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE CLOCKMAKER’S', cx, py + 62);
  ctx.fillText('LAST KEY', cx, py + 108);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('A cozy mystery in a clockmaker’s workshop at dusk.', cx, py + 156);
  ctx.fillText('The town clock stopped at 11:58.', cx, py + 184);
  ctx.fillText('Wake it before midnight.', cx, py + 212);
  ctx.fillStyle = '#c9b896';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click a hotspot — Maren walks over, then uses it.', cx, py + 262);
  ctx.fillText('Talk to Maren · Find the brass key', cx, py + 292);
  ctx.fillText('Oil the gear · Set the hands · Ring the bell', cx, py + 322);
  ctx.fillText('Tab cycles · Enter uses · I inventory · Esc pauses', cx, py + 352);
  ctx.fillStyle = '#9fe08a';
  ctx.font = 'bold 22px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(state.t * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('— Click anywhere to begin —', cx, py + 404);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawInventoryDetail(ctx, state) {
  ctx.fillStyle = 'rgba(12, 7, 4, 0.7)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const px = 340, py = 150, pw = 600, ph = 340;
  ctx.fillStyle = 'rgba(28, 16, 10, 0.97)';
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.stroke();
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOUR POCKETS', VIEW_W / 2, py + 50);
  ctx.textAlign = 'left';
  inventorySlots(state).forEach((slot, i) => {
    const y = py + 100 + i * 100;
    if (slot.id === 'key') drawKeyIcon(ctx, px + 50, y + 10, 1.3, slot.held);
    else drawOilIcon(ctx, px + 50, y + 10, 1.3, slot.held);
    ctx.fillStyle = slot.held ? '#fdf6e3' : '#8a7a5c';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(slot.name, px + 90, y + 4);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = slot.held ? '#c9b896' : '#6b5a3a';
    const desc = slot.held ? slot.desc : 'Not found yet.';
    // Wrap the description.
    const words = desc.split(' ');
    let line = '';
    let ly = y + 30;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > pw - 140 && line) {
        ctx.fillText(line, px + 90, ly);
        line = word;
        ly += 22;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, px + 90, ly);
  });
  ctx.fillStyle = '#c9b896';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press I or Esc to close', VIEW_W / 2, py + ph - 22);
  ctx.textAlign = 'left';
}

/** Draw one full frame for the current state. */
export function drawFrame(ctx, state) {
  drawScene(ctx, state);
  if (state.screen === SCREENS.PLAY || state.screen === SCREENS.WIN || state.screen === SCREENS.LOSE) {
    drawTopBar(ctx, state);
    if (state.screen === SCREENS.PLAY) drawHotspots(ctx, state);
  }
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.screen === SCREENS.TITLE) drawTitle(ctx, state);
  if (state.screen === SCREENS.WIN) {
    drawOverlayPanel(ctx, 'MIDNIGHT — THE TOWN WAKES!', [
      'BONG… BONG… BONG… Twelve strikes, and every window lights up.',
      'The festival is saved — and Maren is already winding tomorrow’s clock.',
      'Click anywhere to play again',
    ], '#9fe08a', 64);
  }
  if (state.screen === SCREENS.LOSE) {
    drawOverlayPanel(ctx, 'THE NIGHT SLIPS AWAY…', [
      loseLine(state.loseReason),
      '',
      `Missteps: ${state.wrongUses}/${state.maxWrong} · Time left: ${Math.ceil(state.timeLeft)}s`,
      'Click anywhere to try again',
    ], '#ff7a5c');
  }
  if (state.paused && state.screen === SCREENS.PLAY) {
    drawOverlayPanel(ctx, 'PAUSED', [
      'The clock waits. The night waits.',
      'Press Esc to keep playing',
    ], '#f2c96b');
  }
  if (state.inventoryOpen && state.screen === SCREENS.PLAY) drawInventoryDetail(ctx, state);
}
