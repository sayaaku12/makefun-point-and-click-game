// Tiny synthesized sounds, made with WebAudio only — no audio files. Every
// sound is a short oscillator blip, started on a user gesture so the browser
// allows it. If audio is unavailable, everything here silently does nothing.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Sound is decoration; a failure never breaks the game.
  }
}

export const sfx = {
  unlock() {
    const ac = ensure();
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  },
  click() { tone(660, 0.07, 'triangle', 0.08); },
  step() { tone(220, 0.05, 'sine', 0.04); },
  pickup() {
    tone(523, 0.1, 'triangle', 0.1);
    tone(784, 0.14, 'triangle', 0.1, 0.09);
  },
  talk() {
    tone(392, 0.09, 'sine', 0.07);
    tone(494, 0.09, 'sine', 0.06, 0.08);
  },
  grind() {
    tone(110, 0.35, 'sawtooth', 0.09);
    tone(98, 0.3, 'sawtooth', 0.07, 0.12);
  },
  oil() { tone(880, 0.18, 'sine', 0.06); },
  wind() {
    tone(330, 0.08, 'triangle', 0.07);
    tone(415, 0.08, 'triangle', 0.07, 0.08);
    tone(494, 0.12, 'triangle', 0.07, 0.16);
  },
  chime() {
    tone(1047, 0.5, 'sine', 0.1);
    tone(1319, 0.5, 'sine', 0.08, 0.1);
  },
  bell() {
    // Twelve slow tolls would take a minute; three deep ones tell the story.
    for (let i = 0; i < 3; i += 1) {
      tone(196, 1.4, 'sine', 0.16, i * 0.9);
      tone(294, 1.1, 'sine', 0.07, i * 0.9);
    }
  },
  meow() {
    tone(620, 0.16, 'sine', 0.09);
    tone(740, 0.14, 'sine', 0.07, 0.12);
  },
  waltz() {
    const notes = [523, 659, 784, 659, 587, 698, 880, 698];
    notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.06, i * 0.18));
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
};

/** Pick the sound for a puzzle event name. */
export function sfxForEvent(event) {
  switch (event) {
    case 'walk': return () => sfx.step();
    case 'talk':
    case 'talk-first':
    case 'talk-again': return () => sfx.talk();
    case 'key-found':
    case 'oil-found': return () => sfx.pickup();
    case 'clock-stuck':
    case 'clock-no-key': return () => sfx.grind();
    case 'clock-oiled': return () => sfx.oil();
    case 'clock-wound': return () => sfx.wind();
    case 'hands-set': return () => sfx.chime();
    case 'bell-win': return () => sfx.bell();
    case 'music-box': return () => sfx.waltz();
    case 'cat-awake': return () => sfx.meow();
    default: return () => sfx.click();
  }
}
