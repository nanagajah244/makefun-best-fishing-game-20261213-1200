// bite.js — read the bite: nibbles tease with small dips, the real bite
// plunges the bobber under with wide rings. Strike on a nibble and you
// scare the fish; strike late and it spits the hook. Reading, not mashing.
import { BITE } from './config.js';
import { gearOf, phaseOf, say } from './state.js';
import { pickSpecies, rollWeight } from './species.js';
import { sound } from './audio.js';
import { splash } from './cast.js';

export function armBite(state, castMetres) {
  const lure = gearOf(state, 'lure');
  const species = pickSpecies(state.rng, state.spotId, phaseOf(state), castMetres, lure.rare);
  state.bite = {
    species,
    kg: rollWeight(state.rng, species),
    castMetres,
    stage: 'waiting',           // waiting | nibble | strike
    timer: (BITE.waitMin + state.rng() * (BITE.waitMax - BITE.waitMin)) / lure.bite,
    nibbles: 0,
    dipPhase: 0,
  };
}

export function updateBite(state, dt, onHooked) {
  const bite = state.bite;
  if (!bite || !state.bobber) return;
  bite.timer -= dt;
  const bobber = state.bobber;

  if (bite.stage === 'waiting') {
    bobber.dip = Math.max(0, bobber.dip - dt * 3);
    if (bite.timer <= 0) {
      if (state.rng() < BITE.nibbleChance && bite.nibbles < 3) {
        bite.stage = 'nibble';
        bite.timer = 0.55 + state.rng() * 0.5;
        bite.nibbles += 1;
        bobber.rings.push({ r: 5, a: 0.65 });
        sound.nibble(state.muted);
        say(state, 'Nibble… small dip, tight rings. Not yet — read it.', 1.6);
      } else {
        bite.stage = 'strike';
        bite.timer = BITE.strikeWindow;
        bobber.rings.push({ r: 8, a: 0.95 }, { r: 22, a: 0.7 }, { r: 40, a: 0.45 });
        sound.strike(state.muted);
        splash(state, bobber.x, bobber.y, 14, '#ffe9b0');
        say(state, 'STRIKE! The bobber is under — hit SPACE now!', BITE.strikeWindow + 0.4);
      }
    }
  } else if (bite.stage === 'nibble') {
    bite.dipPhase += dt * 9;
    bobber.dip = 0.35 + Math.abs(Math.sin(bite.dipPhase)) * 0.3;
    if (bite.timer <= 0) {
      bite.stage = 'waiting';
      bite.timer = (0.9 + state.rng() * 2.4) / gearOf(state, 'lure').bite;
      bobber.dip = 0;
    }
  } else if (bite.stage === 'strike') {
    bobber.dip = 1;
    if (bite.timer <= 0) {
      state.bite = null;
      state.bobber = null;
      state.mode = 'aim';
      say(state, 'Too slow — it spat the hook and melted into the dark.', 3);
    }
  }
  void onHooked;
}

// The player's strike press. Returns 'hooked' | 'scared' | 'nothing'.
export function strike(state) {
  const bite = state.bite;
  if (state.mode !== 'waiting' || !bite) return 'nothing';
  if (bite.stage === 'strike') return 'hooked';
  // Struck at a nibble or at nothing: the fish bolts.
  state.bite = null;
  if (state.bobber) splash(state, state.bobber.x, state.bobber.y, 12, '#9fb4d8');
  state.bobber = null;
  state.mode = 'aim';
  say(state, bite.stage === 'nibble'
    ? 'You struck at a nibble — scared it clean away. Wait for the plunge.'
    : 'Nothing there. Patience: nibbles tease, the plunge is real.', 3.4);
  return 'scared';
}
