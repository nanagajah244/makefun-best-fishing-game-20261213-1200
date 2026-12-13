// cast.js — aim, charge and throw: rod tier and charge power set how far
// the bobber lands, and distance tilts which species can take the bait.
import { VIEW } from './config.js';
import { gearOf, say, burnMinutes } from './state.js';
import { spotById } from './spots.js';
import { NIGHT } from './config.js';
import { sound } from './audio.js';

export const ROD_TIP = { x: 318, y: 252 };

export function startCharge(state) {
  if (state.mode !== 'aim') return;
  state.mode = 'charging';
  state.power = 0;
}

export function updateCharge(state, dt) {
  if (state.mode !== 'charging') return;
  state.power = Math.min(1, state.power + dt * 0.85);
}

export function releaseCast(state) {
  if (state.mode !== 'charging') return;
  const spot = spotById(state.spotId);
  const rod = gearOf(state, 'rod');
  const metres = spot.castMin + (spot.castMax - spot.castMin) * state.power * rod.cast;
  const reach = (metres - spot.castMin) / (spot.castMax * 1.55 - spot.castMin);
  const toX = Math.max(spot.bobberX[0], Math.min(spot.bobberX[1],
    spot.bobberX[0] + (spot.bobberX[1] - spot.bobberX[0]) * Math.min(1, reach * 1.25)));
  const toY = VIEW.waterline + 46 + reach * 150;
  state.cast = { fromX: ROD_TIP.x, fromY: ROD_TIP.y, toX, toY, t: 0, metres };
  state.mode = 'casting';
  state.power = 0;
  burnMinutes(state, NIGHT.castMinutes);
  sound.castWhoosh(state.muted);
  say(state, `Cast away — ${metres.toFixed(0)} m into the ${spot.name.toLowerCase()}. Watch the bobber.`, 2.6);
}

export function updateCast(state, dt, onLanded) {
  if (state.mode !== 'casting' || !state.cast) return;
  state.cast.t += dt * 1.15;
  if (state.cast.t >= 1) {
    const { toX, toY, metres } = state.cast;
    state.bobber = { x: toX, y: toY, dip: 0, rings: [{ r: 6, a: 0.8 }, { r: 16, a: 0.5 }] };
    state.cast = null;
    state.mode = 'waiting';
    sound.plop(state.muted);
    splash(state, toX, toY, 10, '#cfe0ff');
    onLanded(metres);
  }
}

export function bobberFlightPos(cast) {
  const t = Math.min(1, cast.t);
  const x = cast.fromX + (cast.toX - cast.fromX) * t;
  const y = cast.fromY + (cast.toY - cast.fromY) * t - Math.sin(t * Math.PI) * 190;
  return { x, y };
}

export function splash(state, x, y, count, colour) {
  for (let i = 0; i < count; i++) {
    const a = state.rng() * Math.PI - Math.PI;
    const speed = 40 + state.rng() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed * 0.7, vy: -Math.abs(Math.sin(a)) * speed - 30,
      life: 0.55 + state.rng() * 0.4, colour, size: 1.6 + state.rng() * 2.6,
    });
  }
}

export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}
