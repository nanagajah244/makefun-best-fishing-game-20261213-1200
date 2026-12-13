// state.js — one night of fishing: clock, coins, gear, log, and the live
// cast/bite/fight the player is in the middle of.
import { GEAR, NIGHT, phaseAt } from './config.js';
import { SPECIES } from './species.js';

// Small seeded RNG so a night is lively but the screenshot scenes are stable.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newNight(seed = (Date.now() % 2147483647)) {
  return {
    rng: makeRng(seed),
    time: 0,                       // seconds since the night began (animation)
    minute: NIGHT.startMinute,     // night clock, minutes (past 24:00 = after midnight)
    coins: 40,
    earned: 0,                     // what the night was worth, all told
    gear: { rod: 0, line: 0, lure: 0 },
    spotId: 'pier',
    mode: 'aim',                   // aim | charging | casting | waiting | bite | fight | caught | shop | log | dawn
    panelReturn: 'aim',
    aimX: 880,
    power: 0,
    cast: null,                    // {fromX, fromY, toX, toY, t, metres}
    bobber: null,                  // {x, y, dip, rings[]}
    bite: null,                    // {species, kg, stage, timer, nibbles}
    fight: null,                   // {species, kg, metres, tension, surge, pinned, leap}
    lastCatch: null,               // {species, kg, value, isNew}
    message: 'Hold SPACE or the mouse to charge your cast. Aim with the mouse.',
    messageTimer: 6,
    catches: 0,
    log: Object.fromEntries(SPECIES.map((s) => [s.id, { count: 0, bestKg: 0, totalValue: 0 }])),
    particles: [],
    muted: false,
    banner: 5,                     // title banner seconds at night start
  };
}

export function phaseOf(state) {
  return phaseAt(state.minute);
}

export function gearOf(state, kind) {
  return GEAR[kind][state.gear[kind]];
}

export function speciesSeen(state) {
  return SPECIES.filter((s) => state.log[s.id].count > 0).length;
}

export function say(state, text, seconds = 3.2) {
  state.message = text;
  state.messageTimer = seconds;
}

export function burnMinutes(state, minutes) {
  state.minute += minutes;
  if (state.minute >= NIGHT.endMinute && state.mode !== 'dawn') {
    state.mode = 'dawn';
    state.cast = null; state.bobber = null; state.bite = null; state.fight = null;
    say(state, 'Dawn — the lanterns go out.', 8);
  }
}

export function recordCatch(state, species, kg, value) {
  const entry = state.log[species.id];
  const isNew = entry.count === 0;
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, kg);
  entry.totalValue += value;
  state.catches += 1;
  state.coins += value;
  state.earned += value;
  state.lastCatch = { species, kg, value, isNew };
  return isNew;
}
