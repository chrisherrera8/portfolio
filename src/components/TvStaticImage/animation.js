// Timing for the TV static effect: how strong it is each frame, and when the
// photo twitches. No WebGL here; index.jsx calls these once per frame.
//
// The effect moves through three phases:
//   'rest' - no effect, no frames drawn
//   'in'   - pointer is over the photo: fades in, then stays on
//   'out'  - pointer has left: flickers on and off, then goes back to 'rest'
//
// While it shows, a short glitch now and then tears the photo into
// horizontal bands that slide sideways by different distances.

const FADE_IN_MS = 600;
const LEAVE_MS = 400; // flicker on and off for this long after the pointer leaves
const LEAVE_FLICKER_MS = 50; // each on/off step of that flicker
const JUMP_EVERY_MS = [350, 700]; // random gap between twitches
const JUMP_MS = 70; // how long each twitch holds
const FIRST_GLITCH_MS = [200, 600]; // first glitch after entering
const GLITCH_EVERY_MS = [500, 1000]; // random gap between glitches
const GLITCH_MS = 440; // how long each glitch lasts
const GLITCH_STEP_MS = 60; // the bands are re-cut this often during a glitch

const randomBetween = ([lo, hi]) => lo + Math.random() * (hi - lo);

export function createEffectState() {
  return {
    phase: 'rest',
    fadeIn: 0, // 0..1, how far the fade-in has got (kept while leaving)
    leaveStart: 0,
    flickerStep: -1, // which LEAVE_FLICKER_MS step of the leave flicker we're in
    flickerOn: true, // whether the effect shows during that step
    nextJumpAt: 0,
    jumpUntil: 0,
    jumpDir: 1,
    nextGlitchAt: 0,
    glitchStart: 0,
    glitchUntil: 0,
    glitchStep: -1, // which GLITCH_STEP_MS step of the glitch we're in
    glitchAmount: 0, // 0..1, how far the bands slide this step
    glitchSeed: 0, // picks where the bands are cut and how far each slides
  };
}

// The pointer entered. Entering during the leave flicker carries on fading
// in from where the fade had got to.
export function enter(state, now) {
  if (state.phase === 'rest') {
    state.nextJumpAt = now + randomBetween(JUMP_EVERY_MS);
    state.nextGlitchAt = now + randomBetween(FIRST_GLITCH_MS);
    state.glitchUntil = 0;
  }
  state.phase = 'in';
}

// The pointer left: start the leave flicker.
export function leave(state, now) {
  state.phase = 'out';
  state.leaveStart = now;
  state.flickerStep = -1;
}

// Advances one frame and returns the effect's strength, 0..1. dt is the time
// since the last frame in ms. Sets state.phase to 'rest' once the leave
// flicker is over.
export function strengthAt(state, now, dt) {
  if (state.phase === 'in') {
    state.fadeIn = Math.min(1, state.fadeIn + dt / FADE_IN_MS);
    return state.fadeIn;
  }

  // Leaving: each step is on or off at random, more often off as it ends.
  // The first step is always on, so leaving never cuts off at once.
  const elapsed = now - state.leaveStart;
  const progress = elapsed / LEAVE_MS;
  if (progress >= 1) {
    state.phase = 'rest';
    state.fadeIn = 0;
    return 0;
  }
  const step = Math.floor(elapsed / LEAVE_FLICKER_MS);
  if (step !== state.flickerStep) {
    state.flickerStep = step;
    state.flickerOn = step === 0 || Math.random() > progress;
  }
  return state.flickerOn ? state.fadeIn : 0;
}

// The photo's vertical twitch this frame, in device px: 0 most of the time,
// now and then one CSS px up or down for JUMP_MS.
export function jumpAt(state, now, dpr) {
  if (now >= state.nextJumpAt) {
    state.jumpUntil = now + JUMP_MS;
    state.jumpDir = Math.random() < 0.5 ? -1 : 1;
    state.nextJumpAt = now + randomBetween(JUMP_EVERY_MS);
  }
  return now < state.jumpUntil ? state.jumpDir * Math.max(1, Math.round(dpr)) : 0;
}

// The glitch this frame: 0 most of the time; every 3-5 s, for GLITCH_MS, a
// new band layout (state.glitchSeed) and strength every GLITCH_STEP_MS.
// Returns 0..1; read state.glitchSeed alongside it.
export function glitchAt(state, now) {
  if (now >= state.nextGlitchAt) {
    state.glitchStart = now;
    state.glitchUntil = now + GLITCH_MS;
    state.glitchStep = -1;
    state.nextGlitchAt = now + randomBetween(GLITCH_EVERY_MS);
  }
  if (now >= state.glitchUntil) return 0;
  const step = Math.floor((now - state.glitchStart) / GLITCH_STEP_MS);
  if (step !== state.glitchStep) {
    state.glitchStep = step;
    state.glitchSeed = Math.random() * 1000;
    state.glitchAmount = randomBetween([0.4, 1]);
  }
  return state.glitchAmount;
}
