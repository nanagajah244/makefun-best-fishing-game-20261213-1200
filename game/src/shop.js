// shop.js — the tackle stall at the pier head: spend the night's earnings on
// a longer cast, a stronger line, or a lure rare fish cannot ignore.
import { GEAR } from './config.js';
import { say } from './state.js';
import { sound } from './audio.js';

export const SHOP_ROWS = [
  { kind: 'rod', label: 'ROD — cast further', stat: (g) => `cast ×${g.cast.toFixed(2)}` },
  { kind: 'line', label: 'LINE — hold more tension', stat: (g) => `tension ${g.tension}` },
  { kind: 'lure', label: 'LURE — quicker, rarer bites', stat: (g) => `bite ×${g.bite.toFixed(2)} · rare ×${g.rare.toFixed(1)}` },
];

export function nextTier(state, kind) {
  const tier = state.gear[kind] + 1;
  return tier < GEAR[kind].length ? GEAR[kind][tier] : null;
}

export function buyGear(state, kind) {
  const next = nextTier(state, kind);
  if (!next) { say(state, 'That is the finest tackle on the pier already.', 2.4); return false; }
  if (state.coins < next.price) {
    say(state, `${next.name} costs ${next.price} coins — you hold ${state.coins}. Land a few more.`, 2.8);
    return false;
  }
  state.coins -= next.price;
  state.gear[kind] += 1;
  sound.coin(state.muted);
  say(state, `Bought the ${next.name}. Feel the difference on the next cast.`, 3);
  return true;
}

export function openShop(state) {
  if (state.mode === 'shop') { closePanel(state); return; }
  if (['aim', 'caught', 'log'].includes(state.mode)) {
    state.panelReturn = state.mode === 'log' ? state.panelReturn : state.mode;
    state.mode = 'shop';
  }
}

export function closePanel(state) {
  state.mode = state.panelReturn === 'caught' ? 'aim' : (state.panelReturn || 'aim');
}
