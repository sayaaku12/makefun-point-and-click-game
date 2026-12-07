// The puzzle chain: every hotspot use goes through here. Puzzles are solved
// from the story — talk, then key, then wind, then oil, then hands, then bell
// — never by combining everything with everything. A wrong use (winding the
// clock with no key) costs a misstep; three missteps end the night.
import { PHASE, SCREENS, countWrongUse, createState, giveItem, hasItem } from './state.js';
import { eventLine } from './dialogue.js';

/** Say a line and set the one-line banner above the dialogue box. */
function say(state, event, banner = '') {
  const line = eventLine(state, event);
  state.dialogue = line;
  state.banner = banner;
  state.bannerUntil = state.t + 4;
}

function talk(state) {
  const first = state.phase === PHASE.INTRO;
  if (first) state.phase = PHASE.TOLD;
  say(state, first ? 'talk-first' : 'talk-again', first ? 'Maren tells you the plan' : '');
  return 'talk';
}

function useDrawer(state) {
  if (state.phase === PHASE.INTRO) {
    say(state, 'drawer-locked', 'Maren wants a word first');
    return 'drawer-locked';
  }
  if (hasItem(state, 'key')) {
    say(state, 'drawer-empty');
    return 'drawer-empty';
  }
  giveItem(state, 'key');
  if (state.phase === PHASE.TOLD) state.phase = PHASE.HAS_KEY;
  say(state, 'key-found', 'Brass Key added to your inventory');
  return 'key-found';
}

function useShelf(state) {
  if (hasItem(state, 'oil')) {
    say(state, 'shelf-empty');
    return 'shelf-empty';
  }
  giveItem(state, 'oil');
  say(state, 'oil-found', 'Oil Can added to your inventory');
  return 'oil-found';
}

function useMusicBox(state) {
  state.musicPlaying = true;
  state.musicUntil = state.t + 8;
  say(state, 'music-box', 'A little waltz drifts through the workshop');
  return 'music-box';
}

function useWindow(state) {
  if (state.catAwake) {
    say(state, 'cat-asleep');
    return 'cat-asleep';
  }
  state.catAwake = true;
  state.catUntil = state.t + 5;
  say(state, 'cat-awake', 'Miso opens one eye…');
  return 'cat-awake';
}

function useClock(state) {
  // No key yet: a misstep. Maren warns you, and the night notices.
  if (!hasItem(state, 'key')) {
    say(state, 'clock-no-key', 'Misstep! The winding hole is empty');
    countWrongUse(state);
    if (state.screen === SCREENS.LOSE) say(state, 'wrong-clock');
    return 'clock-no-key';
  }
  switch (state.phase) {
    case PHASE.INTRO:
    case PHASE.TOLD:
    case PHASE.HAS_KEY:
      // First wind: the gear grinds and sticks. The story teaches the next step.
      state.phase = PHASE.STUCK;
      say(state, 'clock-stuck', 'GRIND — the gear is stuck fast!');
      return 'clock-stuck';
    case PHASE.STUCK:
      if (!hasItem(state, 'oil')) {
        say(state, 'clock-stuck', 'The gear needs oil first');
        return 'clock-stuck';
      }
      state.phase = PHASE.OILED;
      say(state, 'clock-oiled', 'The gear turns smoothly now');
      return 'clock-oiled';
    case PHASE.OILED:
      state.phase = PHASE.WOUND;
      state.woundAt = state.t;
      say(state, 'clock-wound', 'Tick… tock… the clock lives again!');
      return 'clock-wound';
    case PHASE.WOUND:
      state.phase = PHASE.HANDS_SET;
      say(state, 'hands-set', 'The hands point at midnight');
      return 'hands-set';
    case PHASE.HANDS_SET:
      state.screen = SCREENS.WIN;
      state.bellRing = 0.0001; // start the toll animation
      say(state, 'bell-win', 'BONG… BONG… BONG…');
      return 'bell-win';
    default:
      return 'clock-idle';
  }
}

/** Use a hotspot by id. Returns the event name for the sound to play. */
export function useHotspot(state, id) {
  switch (id) {
    case 'maren': return talk(state);
    case 'drawer': return useDrawer(state);
    case 'shelf': return useShelf(state);
    case 'musicbox': return useMusicBox(state);
    case 'window': return useWindow(state);
    case 'clock': return useClock(state);
    default: return 'none';
  }
}

/**
 * Start using a hotspot: Maren walks to its stand point first, and the use
 * itself happens only when she arrives (input.js calls finishUse on arrival).
 * Talking to Maren needs no walk.
 */
export function startUse(state, hotspot) {
  const m = state.maren;
  if (hotspot.id === 'maren') {
    return useHotspot(state, 'maren');
  }
  state.pendingUse = hotspot.id;
  m.targetX = hotspot.standX;
  const dx = m.targetX - m.x;
  if (Math.abs(dx) < 6) {
    state.pendingUse = null;
    return useHotspot(state, hotspot.id);
  }
  m.walking = true;
  m.facing = dx > 0 ? 1 : -1;
  state.dialogue = { speaker: '', text: `Maren walks over to the ${hotspot.name.toLowerCase()}…` };
  return 'walk';
}

/** Called when Maren arrives: run the pending use. */
export function finishUse(state) {
  if (!state.pendingUse) return 'none';
  const id = state.pendingUse;
  state.pendingUse = null;
  return useHotspot(state, id);
}

/** Reset a state object in place to a fresh night with the same seed, so the
 * input handlers (which close over this object) keep working after restart. */
export function restartState(state) {
  const next = createState(state.seed);
  for (const key of Object.keys(state)) {
    if (!(key in next)) delete state[key];
  }
  Object.assign(state, next);
  state.screen = SCREENS.PLAY;
  state.started = true;
}
