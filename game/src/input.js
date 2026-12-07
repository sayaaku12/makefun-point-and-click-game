// Mouse and keyboard input. Clicking a hotspot sends Maren walking to it
// first and uses it only when she arrives; Tab cycles hotspots, Enter/Space
// uses the selected one, I opens the inventory detail, Esc pauses.
import { VIEW_W, VIEW_H } from './config.js';
import { SCREENS } from './state.js';
import { allHotspots, hotspotAt } from './hotspots.js';
import { startUse, finishUse, restartState } from './puzzles.js';
import { sfx, sfxForEvent } from './audio.js';

function toCanvas(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * VIEW_W,
    y: ((clientY - r.top) / r.height) * VIEW_H,
  };
}

/** The cursor the canvas shows for the hovered hotspot. */
function cursorFor(state) {
  return state.hovered ? 'pointer' : 'default';
}

export function attachInput(canvas, state, onRestart) {
  const playEvent = (event) => {
    sfxForEvent(event)();
  };

  canvas.addEventListener('pointermove', (e) => {
    const p = toCanvas(canvas, e.clientX, e.clientY);
    state.mouse = p;
    if (state.screen !== SCREENS.PLAY || state.paused || state.inventoryOpen) {
      state.hovered = null;
      canvas.style.cursor = 'default';
      return;
    }
    const spot = hotspotAt(state, p.x, p.y);
    state.hovered = spot ? spot.id : null;
    canvas.style.cursor = cursorFor(state);
  });

  canvas.addEventListener('pointerdown', (e) => {
    sfx.unlock();
    const p = toCanvas(canvas, e.clientX, e.clientY);
    state.mouse = p;
    // Title / win / lose: any click starts or restarts.
    if (state.screen === SCREENS.TITLE) {
      state.screen = SCREENS.PLAY;
      state.started = true;
      sfx.click();
      return;
    }
    if (state.screen === SCREENS.WIN || state.screen === SCREENS.LOSE) {
      onRestart();
      return;
    }
    if (state.screen !== SCREENS.PLAY || state.paused || state.inventoryOpen) return;
    if (state.maren.walking) return; // let her finish the walk first
    const spot = hotspotAt(state, p.x, p.y);
    if (!spot) return;
    state.selected = spot.id;
    const event = startUse(state, spot);
    playEvent(event);
  });

  window.addEventListener('keydown', (e) => {
    // Enter/Space restarts after a win or a loss, just like a click does.
    if ((e.key === 'Enter' || e.key === ' ') && (state.screen === SCREENS.WIN || state.screen === SCREENS.LOSE)) {
      e.preventDefault();
      onRestart();
      return;
    }
    if (e.key === 'Escape') {
      if (state.inventoryOpen) {
        state.inventoryOpen = false;
        return;
      }
      if (state.screen === SCREENS.PLAY) {
        state.paused = !state.paused;
        sfx.click();
      }
      return;
    }
    if (state.screen !== SCREENS.PLAY || state.paused) {
      // Enter/Space also starts the game from the title screen.
      if ((e.key === 'Enter' || e.key === ' ') && state.screen === SCREENS.TITLE) {
        e.preventDefault();
        state.screen = SCREENS.PLAY;
        state.started = true;
        sfx.click();
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const spots = allHotspots(state);
      const idx = spots.findIndex((s) => s.id === state.selected);
      const next = spots[(idx + 1) % spots.length];
      state.selected = next.id;
      state.hovered = next.id;
      sfx.click();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (state.inventoryOpen) {
        state.inventoryOpen = false;
        return;
      }
      if (state.maren.walking) return;
      const id = state.selected || 'maren';
      const spots = allHotspots(state);
      const spot = spots.find((s) => s.id === id) || spots[spots.length - 1];
      const event = startUse(state, spot);
      playEvent(event);
      return;
    }
    if (e.key === 'i' || e.key === 'I') {
      state.inventoryOpen = !state.inventoryOpen;
      sfx.click();
    }
  });

  // Expose the walk-arrival hook so the main loop can finish a pending use.
  return {
    onWalkArrived() {
      const event = finishUse(state);
      if (event !== 'none') playEvent(event);
    },
  };
}

/** Restart the night: reset the same state object in place (the handlers
 * close over it), then hand it back. */
export function freshState(state) {
  restartState(state);
  return state;
}
