// main.js — LANTERN TIDE: read the bite, work the tension, land 18 species
// before dawn. Wires state, input, mechanics and rendering into one loop.
import { newNight, recordCatch, say } from './state.js';
import { attachInput } from './input.js';
import { updateCharge, updateCast, updateParticles, splash } from './cast.js';
import { armBite, updateBite } from './bite.js';
import { updateFight } from './fight.js';
import { drawScene } from './render.js';
import { drawHud } from './hud.js';
import { SPECIES } from './species.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');

const state = newNight();
const held = attachInput(canvas, state, { restart });

function restart() {
  // Reset in place so the one set of input listeners keeps driving the game.
  Object.assign(state, newNight());
  say(state, 'A new night. Hold SPACE or the mouse to charge your cast.', 5);
}

// Screenshot scenes: #shot-cover / #shot-bite / #shot-shop / #shot-dawn stage
// a real mid-night state (same code paths, frozen mechanics) so the maker
// can photograph the game exactly as it plays.
function stageShotScene(name) {
  Object.assign(state, newNight(20261213));
  state.banner = 0;
  const byId = (id) => SPECIES.find((s) => s.id === id);
  const landed = [
    ['amber-perch', 0.92, 16], ['dusk-herring', 0.51, 11], ['moonscale-bream', 1.64, 24],
    ['reed-pikelet', 1.87, 30], ['lantern-minnow', 0.31, 7], ['velvet-trout', 2.21, 58],
    ['ember-koi', 3.42, 104],
  ];
  for (const [id, kg, value] of landed) recordCatch(state, byId(id), kg, value);
  state.coins = 186;
  state.frozen = true;

  if (name === 'cover') {
    state.minute = 23 * 60 + 47;                 // deep midnight, moon-path water
    state.banner = 30;                           // title on screen for the cover
    state.gear = { rod: 1, line: 1, lure: 1 };
    const marlin = byId('king-tide-marlin');
    state.mode = 'fight';
    state.fight = {
      species: marlin, kg: 11.8, metres: 17, startMetres: 38, tension: 92,
      stamina: 0.62, surge: 0.8, surgeIn: 9, pinned: 0, leap: 0.72,
      x: 830, y: 522, clickTimer: 0,
    };
    say(state, 'SURGE! Ease off — let it run or the line snaps!', 30);
  } else if (name === 'bite') {
    state.minute = 20 * 60 + 12;                 // dusk gold on the water
    state.spotId = 'reeds';
    state.mode = 'waiting';
    state.bobber = { x: 860, y: 516, dip: 1, rings: [{ r: 18, a: 0.95 }, { r: 44, a: 0.7 }, { r: 78, a: 0.45 }] };
    state.bite = { species: byId('ember-koi'), kg: 3.1, castMetres: 24, stage: 'strike', timer: 9, nibbles: 2, dipPhase: 0 };
    splash(state, 860, 516, 22, '#ffe9b0');
    say(state, 'STRIKE! The bobber is under — hit SPACE now!', 30);
  } else if (name === 'shop') {
    state.minute = 24 * 60 + 35;
    state.mode = 'shop';
    state.panelReturn = 'aim';
    say(state, 'Spend the night’s earnings: rod, line, lure.', 30);
  } else if (name === 'log') {
    state.minute = 25 * 60 + 10;
    state.mode = 'log';
    state.panelReturn = 'aim';
    say(state, 'The species log: what the night was worth.', 30);
  } else if (name === 'dawn') {
    state.minute = 29 * 60 + 40;
    state.mode = 'dawn';
    recordCatch(state, byId('firstlight-salmon'), 5.86, 246);
    recordCatch(state, byId('indigo-eel'), 2.74, 71);
    recordCatch(state, byId('starbelly'), 1.58, 88);
    say(state, 'Dawn — the lanterns go out.', 30);
  }
}

const shot = location.hash.replace('#shot-', '');
if (['cover', 'bite', 'shop', 'log', 'dawn'].includes(shot)) stageShotScene(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.banner > 0 && !state.frozen) state.banner -= dt;
  if (state.messageTimer > 0 && !state.frozen) state.messageTimer -= dt;
  updateParticles(state, dt);
  if (state.bobber) {
    for (const ring of state.bobber.rings) { ring.r += dt * 46; ring.a -= dt * 0.55; }
    state.bobber.rings = state.bobber.rings.filter((r) => r.a > 0);
  }

  if (!state.frozen) {
    updateCharge(state, dt);
    updateCast(state, dt, (metres) => armBite(state, metres));
    if (state.mode === 'waiting') updateBite(state, dt);
    if (state.mode === 'fight') updateFight(state, dt, held.press);
  }

  drawScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
