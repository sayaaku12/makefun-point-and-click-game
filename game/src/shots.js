// The staged screenshots behind ?shot=start|play|discovery|end. Each one sets
// the real game state to a moment a short play-through really reaches, freezes
// the animation clock so the frame is repeatable, and draws it once. Same seed,
// same frame — every time.
import { PHASE, SCREENS } from './state.js';
import { marenLine } from './dialogue.js';

/** Freeze animation time so dust, pendulum and blinking never move the frame. */
function freeze(state, t = 2.5) {
  state.t = t;
}

/**
 * Set `state` to the named scene and return the screen to draw.
 * start: the title screen over the fresh workshop.
 * play: mid-game — Maren walking to the clock, key and oil already pocketed.
 * discovery: the gear is oiled, the clock ticks, Maren has just wound it.
 * end: the win screen, midnight struck, the town lit.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    state.screen = SCREENS.PLAY;
    state.phase = PHASE.HAS_KEY;
    state.inventory.key = true;
    state.inventory.oil = true;
    state.timeLeft = 262;
    state.dialogue = {
      speaker: 'MAREN',
      text: 'Ah, the key! Now wind the grandfather clock — but mind, its gear has stuck before. Listen for the grind.',
    };
    // Maren, mid-stride on her way to the clock.
    state.maren.x = 780;
    state.maren.targetX = 950;
    state.maren.walking = true;
    state.maren.walkPhase = 1.4;
    state.maren.facing = 1;
    state.pendingUse = 'clock';
    state.selected = 'clock';
    state.hovered = 'clock';
    state.mouse = { x: 1096, y: 300 };
    freeze(state);
    return;
  }
  if (name === 'discovery') {
    state.screen = SCREENS.PLAY;
    state.phase = PHASE.WOUND;
    state.inventory.key = true;
    state.inventory.oil = true;
    state.timeLeft = 198;
    state.dialogue = {
      speaker: 'MAREN',
      text: 'Listen — tick… tock… tick… She lives again! Now set the hands to twelve.',
    };
    state.banner = 'Tick… tock… the clock lives again!';
    state.bannerUntil = 99;
    state.maren.x = 950;
    state.maren.targetX = 950;
    state.maren.facing = 1;
    state.selected = 'clock';
    state.hovered = null;
    freeze(state, 2.5);
    // Freeze runs after the banner is set (it used to clear it); re-assert.
    state.bannerUntil = 99;
    return;
  }
  if (name === 'end') {
    state.screen = SCREENS.WIN;
    state.phase = PHASE.HANDS_SET;
    state.inventory.key = true;
    state.inventory.oil = true;
    state.timeLeft = 143;
    state.dialogue = {
      speaker: 'MAREN',
      text: 'The clock strikes twelve! Lights bloom across the town — we did it, child!',
    };
    state.maren.x = 950;
    state.maren.targetX = 950;
    state.maren.facing = 1;
    freeze(state, 2.5);
    return;
  }
  // Default: start — the title screen over the fresh workshop.
  state.screen = SCREENS.TITLE;
  state.phase = PHASE.INTRO;
  state.dialogue = { speaker: 'MAREN', text: marenLine(state) };
  freeze(state);
}
