// fight.js — work the tension: hold to reel, ease off when the fish surges.
// Pin the meter at the line's ceiling and it snaps; land the fish at 0 m.
import { FIGHT, NIGHT } from './config.js';
import { gearOf, say, burnMinutes, recordCatch } from './state.js';
import { valueOf } from './species.js';
import { sound } from './audio.js';
import { splash } from './cast.js';

export function startFight(state) {
  const bite = state.bite;
  state.fight = {
    species: bite.species,
    kg: bite.kg,
    metres: Math.max(10, bite.castMetres * 0.92),
    startMetres: Math.max(10, bite.castMetres * 0.92),
    tension: 34,
    stamina: 0.55 + bite.species.fight * 0.45,
    surge: 0,                 // seconds of surge remaining
    surgeIn: 1.6 + state.rng() * 2.2,
    pinned: 0,
    leap: 0,                  // leap animation timer
    x: state.bobber ? state.bobber.x : 900,
    y: state.bobber ? state.bobber.y : 520,
    clickTimer: 0,
  };
  state.bite = null;
  state.bobber = null;
  state.mode = 'fight';
  say(state, `Hooked! Something heavy — reel in the green, ease off on the surge.`, 3);
  sound.splash(state.muted);
}

// Returns 'fighting' | 'landed' | 'snapped'.
export function updateFight(state, dt, holding) {
  const f = state.fight;
  if (!f) return 'fighting';
  const ceiling = gearOf(state, 'line').tension;
  const strength = f.species.fight * (0.7 + f.kg / Math.max(1, f.species.maxKg) * 0.7);

  // Surges: telegraphed, then the fish runs and tension spikes if you hold.
  if (f.surge > 0) {
    f.surge -= dt;
    f.metres += dt * (5 + strength * 4) * f.stamina;
    f.leap = Math.min(1, f.leap + dt * 3);
  } else {
    f.leap = Math.max(0, f.leap - dt * 2.2);
    f.surgeIn -= dt;
    if (f.surgeIn <= 0 && f.stamina > 0.12) {
      f.surge = 0.9 + state.rng() * 0.9;
      f.surgeIn = 2.0 + state.rng() * 2.6;
      sound.surge(state.muted);
      splash(state, f.x, f.y, 18, '#cfe0ff');
      say(state, 'SURGE! Ease off — let it run or the line snaps!', 1.5);
    }
  }

  if (holding) {
    const pull = Math.max(6, FIGHT.reelSpeed - strength * 13) * (f.surge > 0 ? 0.25 : 1);
    f.metres -= pull * dt * 0.32;
    f.tension += (FIGHT.tensionRise + strength * 9 + (f.surge > 0 ? FIGHT.surgeTension : 0)) * dt;
    f.stamina = Math.max(0, f.stamina - dt * 0.055);
    f.clickTimer -= dt;
    if (f.clickTimer <= 0) { f.clickTimer = 0.09; sound.reelClick(state.muted); }
  } else {
    f.tension -= FIGHT.tensionFall * dt;
    f.metres += FIGHT.easeDrift * dt * 0.32 * f.stamina;
    f.stamina = Math.min(1, f.stamina + dt * 0.012);
  }

  f.tension = Math.max(0, Math.min(ceiling, f.tension));
  f.metres = Math.max(0, Math.min(f.startMetres * 1.25, f.metres));

  // The fish works its way toward the pier as metres come off.
  const closeness = 1 - f.metres / (f.startMetres * 1.1);
  f.x = 1060 - closeness * 560 + Math.sin(state.time * 2.1) * 26;
  f.y = 560 - closeness * 66 + Math.sin(state.time * 3.3) * 7;

  if (f.tension >= ceiling - 0.01) {
    f.pinned += dt;
    if (f.pinned >= FIGHT.snapGrace) {
      splash(state, f.x, f.y, 26, '#ffd76a');
      sound.snap(state.muted);
      state.fight = null;
      state.mode = 'aim';
      say(state, `SNAP! The ${f.species.name} took your lure into the dark. A stronger line would hold.`, 4);
      return 'snapped';
    }
  } else {
    f.pinned = Math.max(0, f.pinned - dt * 2);
  }

  if (f.metres <= 0.4) {
    const value = valueOf(f.species, f.kg);
    const isNew = recordCatch(state, f.species, f.kg, value);
    splash(state, 470, 470, 34, '#ffe9b0');
    sound.catchChime(state.muted);
    state.fight = null;
    state.mode = 'caught';
    burnMinutes(state, NIGHT.catchMinutes);
    say(state, isNew
      ? `New species! ${f.species.name} — ${f.kg.toFixed(2)} kg, worth ${value} coins.`
      : `${f.species.name} landed — ${f.kg.toFixed(2)} kg, worth ${value} coins.`, 5);
    return 'landed';
  }
  return 'fighting';
}

export function tensionZone(state) {
  const f = state.fight;
  if (!f) return 'calm';
  const share = f.tension / gearOf(state, 'line').tension;
  if (share > 0.86) return 'danger';
  if (share > 0.58) return 'working';
  return 'green';
}
