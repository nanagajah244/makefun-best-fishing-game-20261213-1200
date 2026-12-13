// log.js — the species log: 18 silhouettes that fill in as the night pays
// out, with counts, best weights and what each species has earned you.
import { SPECIES } from './species.js';
import { speciesSeen } from './state.js';

export function logRows(state) {
  return SPECIES.map((species) => ({
    species,
    count: state.log[species.id].count,
    bestKg: state.log[species.id].bestKg,
    totalValue: state.log[species.id].totalValue,
    seen: state.log[species.id].count > 0,
  }));
}

export function nightSummary(state) {
  const rows = logRows(state).filter((r) => r.seen);
  const best = rows.reduce((top, r) => (r.bestKg > (top?.bestKg ?? 0) ? r : top), null);
  const richest = rows.reduce((top, r) => (r.totalValue > (top?.totalValue ?? 0) ? r : top), null);
  return {
    catches: state.catches,
    species: speciesSeen(state),
    speciesTotal: SPECIES.length,
    earned: state.earned,
    coinsLeft: state.coins,
    best,
    richest,
    rows,
  };
}

export function openLog(state) {
  if (state.mode === 'log') { state.mode = state.panelReturn || 'aim'; return; }
  if (['aim', 'caught', 'shop'].includes(state.mode)) {
    state.panelReturn = state.mode === 'shop' ? state.panelReturn : state.mode;
    state.mode = 'log';
  }
}
