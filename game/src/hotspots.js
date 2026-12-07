// Hotspots: the usable places in the workshop. Each has a painted rectangle,
// a stand point Maren walks to, a label, and the verb the cursor shows.
// The clock is the goal; the drawer hides the key; the shelf holds the oil.
import { PHASE } from './state.js';

// Static hotspots. Maren's own hotspot is dynamic (it follows her).
export const HOTSPOTS = [
  {
    id: 'clock',
    name: 'Grandfather Clock',
    rect: { x: 1008, y: 128, w: 176, h: 428 },
    standX: 950,
    labelY: 116,
  },
  {
    id: 'drawer',
    name: 'Workbench Drawer',
    rect: { x: 176, y: 428, w: 208, h: 96 },
    standX: 300,
    labelY: 416,
  },
  {
    id: 'shelf',
    name: 'Shelf — Oil Can',
    rect: { x: 300, y: 64, w: 150, h: 96 },
    standX: 375,
    labelY: 52,
  },
  {
    id: 'musicbox',
    name: 'Music Box',
    rect: { x: 460, y: 64, w: 140, h: 96 },
    standX: 530,
    labelY: 52,
  },
  {
    id: 'window',
    name: 'Window — Miso the Cat',
    rect: { x: 56, y: 76, w: 208, h: 236 },
    standX: 176,
    labelY: 64,
  },
];

/** Maren's hotspot follows her as she walks. */
export function marenHotspot(state) {
  const m = state.maren;
  return {
    id: 'maren',
    name: 'Maren, the Clockmaker',
    rect: { x: m.x - 46, y: m.y - 210, w: 92, h: 210 },
    standX: m.x,
    labelY: m.y - 222,
  };
}

/** Every hotspot, in Tab-cycle order: clock, drawer, shelf, music box, window, Maren. */
export function allHotspots(state) {
  return [...HOTSPOTS, marenHotspot(state)];
}

export function hotspotById(state, id) {
  return allHotspots(state).find((h) => h.id === id) || null;
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hotspotAt(state, x, y) {
  // Maren is checked first so she stays clickable in front of the bench.
  const list = allHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (pointInRect(x, y, list[i].rect)) return list[i];
  }
  return null;
}

/** The verb the cursor and hover label show for a hotspot in this state. */
export function verbFor(state, id) {
  switch (id) {
    case 'maren':
      return 'Talk to Maren';
    case 'drawer':
      return state.inventory.key ? 'Open the drawer' : 'Open the drawer';
    case 'shelf':
      return state.inventory.oil ? 'Look at the shelf' : 'Take the oil can';
    case 'musicbox':
      return 'Play the music box';
    case 'window':
      return 'Pet Miso the cat';
    case 'clock': {
      if (!state.inventory.key) return 'Wind the clock';
      if (state.phase === PHASE.STUCK) return 'Oil the stuck gear';
      if (state.phase === PHASE.OILED) return 'Wind the clock';
      if (state.phase === PHASE.WOUND) return 'Set the hands to midnight';
      if (state.phase === PHASE.HANDS_SET) return 'Ring the bell!';
      return 'Wind the clock';
    }
    default:
      return 'Use';
  }
}
