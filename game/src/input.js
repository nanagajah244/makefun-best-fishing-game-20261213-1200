// input.js — keyboard and mouse: hold to charge and to reel, tap to strike,
// 1/2/3 change spot, B shop, L log, M mute, R new night at dawn.
import { VIEW } from './config.js';
import { startCharge, releaseCast } from './cast.js';
import { strike } from './bite.js';
import { startFight } from './fight.js';
import { openShop, closePanel, buyGear, SHOP_ROWS } from './shop.js';
import { openLog } from './log.js';
import { SPOTS } from './spots.js';
import { say } from './state.js';

export function attachInput(canvas, state, hooks) {
  const held = { press: false };
  let pressAt = 0;

  function toGame(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * VIEW.width,
      y: (ev.clientY - rect.top) / rect.height * VIEW.height,
    };
  }

  function pressDown() {
    if (held.press) return;
    held.press = true;
    pressAt = state.time;
    if (state.mode === 'aim') startCharge(state);
    else if (state.mode === 'waiting') {
      if (strike(state) === 'hooked') startFight(state);
    } else if (state.mode === 'caught') {
      state.mode = 'aim';
      say(state, 'Cast again — or press B for the tackle stall, L for the log.', 3);
    }
  }

  function pressUp() {
    if (!held.press) return;
    held.press = false;
    if (state.mode === 'charging') releaseCast(state);
    void pressAt;
  }

  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    state.aimX = Math.max(480, Math.min(1180, p.x));
    state.pointer = p;
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toGame(ev);
    state.pointer = p;
    if (handlePanelClick(state, p)) return;
    if (handleSpotClick(state, p)) return;
    pressDown();
  });
  window.addEventListener('pointerup', pressUp);

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k === ' ' || k === 'enter') { ev.preventDefault(); pressDown(); }
    else if (k === '1' || k === '2' || k === '3') chooseSpot(state, SPOTS[Number(k) - 1].id);
    else if (k === 'b') openShop(state);
    else if (k === 'l' || k === 'tab') { ev.preventDefault(); openLog(state); }
    else if (k === 'escape') { if (state.mode === 'shop' || state.mode === 'log') closePanel(state); }
    else if (k === 'm') { state.muted = !state.muted; say(state, state.muted ? 'Sound off.' : 'Sound on.', 1.6); }
    else if (k === 'r' && state.mode === 'dawn') hooks.restart();
    else if (state.mode === 'shop' && (k === 'z' || k === 'x' || k === 'c')) {
      buyGear(state, SHOP_ROWS[['z', 'x', 'c'].indexOf(k)].kind);
    }
  });
  window.addEventListener('keyup', (ev) => {
    if (ev.key === ' ' || ev.key === 'Enter') pressUp();
  });

  return held;
}

export function chooseSpot(state, spotId) {
  if (!['aim', 'caught'].includes(state.mode)) {
    say(state, 'Finish this cast before you move along the pier.', 2);
    return;
  }
  state.spotId = spotId;
  state.mode = 'aim';
  const spot = SPOTS.find((s) => s.id === spotId);
  say(state, `${spot.name}: ${spot.blurb}`, 3.4);
}

// Click targets mirror the panels hud.js draws; keep the boxes in one place.
export const SPOT_TABS = SPOTS.map((s, i) => ({ id: s.id, x: 452 + i * 196, y: 664, w: 184, h: 42 }));
export const SHOP_BUY_BOXES = SHOP_ROWS.map((row, i) => ({ kind: row.kind, x: 770, y: 196 + i * 118, w: 150, h: 46 }));

function handleSpotClick(state, p) {
  if (!['aim', 'caught'].includes(state.mode)) return false;
  const tab = SPOT_TABS.find((t) => p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h);
  if (!tab) return false;
  chooseSpot(state, tab.id);
  return true;
}

function handlePanelClick(state, p) {
  if (state.mode !== 'shop') return false;
  const box = SHOP_BUY_BOXES.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (!box) return false;
  buyGear(state, box.kind);
  return true;
}
