// The whole game state: screen, story phase, Maren's walk, inventory, the
// midnight timer and the misstep counter. Everything the renderers draw and
// the puzzle logic reads lives here, so a staged screenshot is just a state.
import { TIME_LIMIT_SECONDS, MAX_WRONG_USES, WALK_SPEED } from './config.js';
import { makeRng, range } from './random.js';

// Story phases, in the order the puzzle chain walks them.
export const PHASE = {
  INTRO: 0, // Maren has not told you the plan yet.
  TOLD: 1, // She told you about the brass key in the drawer.
  HAS_KEY: 2, // The key is in your pocket.
  STUCK: 3, // You tried to wind the clock and the gear ground to a halt.
  OILED: 4, // The gear is oiled and ready.
  WOUND: 5, // The clock ticks again.
  HANDS_SET: 6, // The hands point at midnight. Ring the bell.
};

export const SCREENS = {
  TITLE: 'title',
  PLAY: 'play',
  WIN: 'win',
  LOSE: 'lose',
};

// Maren starts beside her workbench, mid-scene.
export const MAREN_START_X = 620;
export const MAREN_Y = 470; // feet on the floorboards

/** A fresh state for a seed. Dust motes and stars are fixed per seed. */
export function createState(seed = 1) {
  const rng = makeRng(seed);
  const motes = [];
  for (let i = 0; i < 26; i += 1) {
    motes.push({ x: range(rng, 40, 1240), y: range(rng, 40, 520), r: range(rng, 1, 2.6), s: range(rng, 0.3, 1) });
  }
  const stars = [];
  for (let i = 0; i < 24; i += 1) {
    stars.push({ x: range(rng, 70, 250), y: range(rng, 92, 240), r: range(rng, 0.8, 2) });
  }
  return {
    seed,
    screen: SCREENS.TITLE,
    phase: PHASE.INTRO,
    timeLeft: TIME_LIMIT_SECONDS,
    wrongUses: 0,
    maxWrong: MAX_WRONG_USES,
    // What the player carries. Slots stay visible even when empty.
    inventory: { key: false, oil: false },
    inventoryOpen: false,
    paused: false,
    maren: {
      x: MAREN_START_X,
      y: MAREN_Y,
      targetX: MAREN_START_X,
      walking: false,
      walkPhase: 0,
      facing: -1, // -1 faces the bench, 1 faces the clock
    },
    // The hotspot Maren is walking to, and what to do when she arrives.
    pendingUse: null,
    hovered: null,
    selected: null, // keyboard-cycled hotspot id
    dialogue: {
      speaker: 'MAREN',
      text: 'The town clock stopped at 11:58, child. If it does not strike midnight, the festival lights will never wake.',
    },
    // Small one-line event banner shown above the dialogue box.
    banner: '',
    bannerUntil: 0,
    motes,
    stars,
    // Animation clock, in seconds. Frozen for staged screenshots.
    t: 0,
    // How far the pendulum has swung; the clock only ticks once wound.
    pendulum: 0,
    // Animation time when the clock was wound (hands creep toward midnight).
    woundAt: null,
    // Bell toll animation on the win screen (0..1).
    bellRing: 0,
    // The music box is playing its little waltz.
    musicPlaying: false,
    musicUntil: 0,
    // Cat nap state: asleep, or briefly awake after a click.
    catAwake: false,
    catUntil: 0,
    started: false,
  };
}

/** The one-line objective shown in the top bar for the current phase. */
export function objectiveFor(state) {
  if (state.screen === SCREENS.WIN) return 'The town wakes — you did it!';
  if (state.screen === SCREENS.LOSE) return 'The night slips away…';
  switch (state.phase) {
    case PHASE.INTRO: return 'Talk to Maren';
    case PHASE.TOLD: return 'Find the brass key in the workbench drawer';
    case PHASE.HAS_KEY: return 'Wind the grandfather clock with the brass key';
    case PHASE.STUCK: return 'Oil the stuck gear — the oil can is on the shelf';
    case PHASE.OILED: return 'Wind the grandfather clock';
    case PHASE.WOUND: return 'Set the clock hands to midnight';
    case PHASE.HANDS_SET: return 'Ring the bell — wake the town!';
    default: return 'Wake the town clock before midnight';
  }
}

export function hasItem(state, id) {
  return Boolean(state.inventory[id]);
}

export function giveItem(state, id) {
  state.inventory[id] = true;
}

/** Count a misstep; at the limit the night slips away and the game is lost. */
export function countWrongUse(state) {
  state.wrongUses += 1;
  if (state.wrongUses >= state.maxWrong) {
    state.screen = SCREENS.LOSE;
    state.loseReason = 'missteps';
    return true;
  }
  return false;
}

/** Advance the clock by dt seconds; the deadline only runs while playing. */
export function tickTimer(state, dt) {
  if (state.screen !== SCREENS.PLAY || state.paused || state.inventoryOpen) return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = SCREENS.LOSE;
    state.loseReason = 'time';
  }
}

/** Walk Maren toward her target; returns true the frame she arrives. */
export function stepWalk(state, dt) {
  const m = state.maren;
  if (!m.walking) return false;
  const dx = m.targetX - m.x;
  const step = WALK_SPEED * dt;
  m.walkPhase += dt * 9;
  if (Math.abs(dx) <= step) {
    m.x = m.targetX;
    m.walking = false;
    m.walkPhase = 0;
    return true;
  }
  m.x += Math.sign(dx) * step;
  m.facing = dx > 0 ? 1 : -1;
  return false;
}
