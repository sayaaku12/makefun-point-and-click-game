// Boot and the game loop. ?seed=N fixes the dust, stars and cat's spots.
// ?shot=start|play|discovery|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a
// screenshot. ?time=N sets the midnight timer to N seconds (for testing the
// timeout ending quickly).
import { VIEW_W, VIEW_H } from './config.js';
import { createState, tickTimer, stepWalk } from './state.js';
import { drawFrame } from './render.js';
import { attachInput, freshState } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');
const timeParam = Number(params.get('time') || '0') || 0;

let state = createState(seed);
if (timeParam > 0) state.timeLeft = timeParam;

const status = document.getElementById('status');
function announce(text) {
  if (status) status.textContent = text;
}

let input = null;
function restart() {
  freshState(state);
  announce('A new night begins. Talk to Maren.');
}
input = attachInput(canvas, state, restart);

// Expose the live state for playtesting from the browser console.
window.__game = {
  get state() { return state; },
  restart,
};

function runShot(name) {
  stageShot(name, state);
  drawFrame(ctx, state);
  drawFrame(ctx, state);
  window.__shotReady = true;
  announce(`Screenshot scene ${name} ready.`);
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  let lastAnnounced = '';
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // The animation clock runs on every screen (the title blinks, dust
    // drifts); the midnight timer only runs while playing.
    if (!state.paused) state.t += dt;
    // The cat wakes and sleeps on its own clock.
    if (state.catAwake && state.t > state.catUntil) state.catAwake = false;
    if (state.musicPlaying && state.t > state.musicUntil) state.musicPlaying = false;
    tickTimer(state, dt);
    if (stepWalk(state, dt)) input.onWalkArrived();
    if (state.screen === 'win') state.bellRing = Math.min(1, state.bellRing + dt);
    drawFrame(ctx, state);
    // Keep the status line (screen readers) in step with the dialogue.
    const key = `${state.screen}|${state.dialogue.text}`;
    if (key !== lastAnnounced) {
      lastAnnounced = key;
      announce(state.dialogue.text);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
