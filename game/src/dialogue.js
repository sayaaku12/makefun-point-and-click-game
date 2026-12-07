// Every line Maren speaks, and the narration for each event. Maren remembers:
// what she says when you talk to her changes with the story phase, and she
// comments on what you have already done.
import { PHASE } from './state.js';

/** Maren's line when the player talks to her, per phase. She remembers. */
export function marenLine(state) {
  switch (state.phase) {
    case PHASE.INTRO:
      return 'The town clock stopped at 11:58, child. If it does not strike midnight, the festival lights will never wake. The brass key is in my workbench drawer.';
    case PHASE.TOLD:
      return 'The drawer, dear — the little brass key, wrapped in blue cloth. It winds the old clock.';
    case PHASE.HAS_KEY:
      return 'Ah, the key! Now wind the grandfather clock — but mind, its gear has stuck before. Listen for the grind.';
    case PHASE.STUCK:
      return 'There — the gear grinds! It needs oil, dear. The oil can is on the shelf, by my mother’s music box.';
    case PHASE.OILED:
      return 'Smooth as butter now. Wind her up, dear, and mind the pendulum.';
    case PHASE.WOUND:
      return 'She ticks again! Now set the hands to twelve — gently, gently.';
    case PHASE.HANDS_SET:
      return 'Midnight, right on the mark. Ring the bell, child — and wake the town!';
    default:
      return 'The clock, dear. The clock.';
  }
}

/** Narration + dialogue for a puzzle event. Returns { speaker, text }. */
export function eventLine(state, event) {
  switch (event) {
    case 'talk-first':
      return { speaker: 'MAREN', text: marenLine(state) };
    case 'talk-again':
      return { speaker: 'MAREN', text: marenLine(state) };
    case 'key-found':
      return { speaker: 'MAREN', text: 'There it is — the brass key, warm from the drawer. It has wound this clock for forty winters.' };
    case 'drawer-empty':
      return { speaker: 'MAREN', text: 'Only sawdust and spare screws now. The key is already in your pocket, dear.' };
    case 'drawer-locked':
      return { speaker: 'MAREN', text: 'Best ask me what we are doing first, child. Talk to me before you go rummaging.' };
    case 'oil-found':
      return { speaker: 'MAREN', text: 'The oil can — good. One careful drop on the gear, no more. Clock oil is patient stuff.' };
    case 'shelf-empty':
      return { speaker: 'MAREN', text: 'The shelf holds my mother’s music box and a jar of clock oil — the oil can is already in your pocket.' };
    case 'clock-no-key':
      return { speaker: 'MAREN', text: 'The winding hole is empty — I need the brass key first. Check my workbench drawer.' };
    case 'clock-stuck':
      return { speaker: 'MAREN', text: 'GRIND — there it is. The gear is stuck fast. Oil it, dear, before you force anything.' };
    case 'clock-oiled':
      return { speaker: 'MAREN', text: 'One drop, and the gear sighs like an old cat. Now wind her — slow and steady.' };
    case 'clock-wound':
      return { speaker: 'MAREN', text: 'Listen — tick… tock… tick… She lives again! Now set the hands to twelve.' };
    case 'hands-set':
      return { speaker: 'MAREN', text: 'Midnight, right on the mark. Ring the bell, child — and wake the town!' };
    case 'bell-win':
      return { speaker: 'MAREN', text: 'The clock strikes twelve! Lights bloom across the town — we did it, child!' };
    case 'music-box':
      return { speaker: 'MAREN', text: 'My mother’s music box. It still knows the midnight waltz — play it when the clock is done, and we shall dance.' };
    case 'cat-asleep':
      return { speaker: 'MISO THE CAT', text: 'Mrrp… (Miso sleeps on, dreaming of warm windowsills and ticking clocks.)' };
    case 'cat-awake':
      return { speaker: 'MISO THE CAT', text: 'Mrrp?! (Miso opens one eye, unimpressed, and goes straight back to sleep.)' };
    case 'wrong-clock':
      return { speaker: 'MAREN', text: 'Not like that, dear — you will strip the gear. Think: what does the clock actually need?' };
    default:
      return { speaker: 'MAREN', text: 'Hm?' };
  }
}

/** The win-screen line, spoken as the town lights come on. */
export function winLine() {
  return 'BONG… BONG… BONG… Twelve strikes, and every window in town lights up at once. The festival is saved — and Maren is already winding tomorrow’s clock.';
}

/** The lose-screen line, per reason. */
export function loseLine(reason) {
  if (reason === 'time') {
    return 'The night slips away… Midnight passed in silence, and the town stayed dark. Try again — the clock is patient, and so am I.';
  }
  return 'Three missteps, and the moment is gone… The old clock forgives, dear — but midnight does not wait. Try again.';
}
