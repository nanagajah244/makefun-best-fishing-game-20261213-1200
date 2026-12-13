// species.js — the 18 species of the night tide, each with its own silhouette,
// colours, weight, value, fight, and the spots and hours where it bites.
// shape: body plan drawn by fishart.js. spots/phases: relative bite weights.
export const SPECIES = [
  { id: 'lantern-minnow', name: 'Lantern Minnow', shape: 'minnow', body: '#f2c14e', belly: '#ffe9b0', fin: '#d98a2b', pattern: 'glowdot', minKg: 0.08, maxKg: 0.4, value: 6, fight: 0.35, rarity: 1.0, spots: { pier: 5, reeds: 6, rocks: 2 }, phases: { dusk: 6, midnight: 4, dawn: 5 } },
  { id: 'amber-perch', name: 'Amber Perch', shape: 'perch', body: '#e07b39', belly: '#f7c873', fin: '#a34d1d', pattern: 'bars', minKg: 0.3, maxKg: 1.4, value: 14, fight: 0.6, rarity: 1.0, spots: { pier: 6, reeds: 4, rocks: 3 }, phases: { dusk: 7, midnight: 3, dawn: 6 } },
  { id: 'moonscale-bream', name: 'Moonscale Bream', shape: 'bream', body: '#9fb4d8', belly: '#e8eefc', fin: '#5f76a8', pattern: 'scales', minKg: 0.5, maxKg: 2.2, value: 20, fight: 0.7, rarity: 0.9, spots: { pier: 6, reeds: 3, rocks: 4 }, phases: { dusk: 4, midnight: 7, dawn: 4 } },
  { id: 'reed-pikelet', name: 'Reed Pikelet', shape: 'pike', body: '#5d8a4a', belly: '#cfe3ae', fin: '#3c5f2e', pattern: 'spots', minKg: 0.6, maxKg: 2.8, value: 26, fight: 1.0, rarity: 0.8, spots: { pier: 1, reeds: 8, rocks: 1 }, phases: { dusk: 7, midnight: 2, dawn: 7 } },
  { id: 'dusk-herring', name: 'Dusk Herring', shape: 'herring', body: '#7e93b8', belly: '#dfe8f5', fin: '#4c628a', pattern: 'stripe', minKg: 0.2, maxKg: 0.9, value: 12, fight: 0.5, rarity: 1.0, spots: { pier: 7, reeds: 2, rocks: 5 }, phases: { dusk: 9, midnight: 2, dawn: 3 } },
  { id: 'copper-tench', name: 'Copper Tench', shape: 'bream', body: '#a86a3c', belly: '#e0b27e', fin: '#6f4220', pattern: 'scales', minKg: 0.8, maxKg: 3.2, value: 34, fight: 0.9, rarity: 0.7, spots: { pier: 3, reeds: 6, rocks: 2 }, phases: { dusk: 5, midnight: 5, dawn: 5 } },
  { id: 'glass-catfish', name: 'Glass Catfish', shape: 'catfish', body: '#b9d6d2', belly: '#eefaf6', fin: '#6fa39c', pattern: 'whiskers', minKg: 0.4, maxKg: 1.8, value: 38, fight: 0.8, rarity: 0.55, spots: { pier: 2, reeds: 7, rocks: 2 }, phases: { dusk: 2, midnight: 8, dawn: 2 } },
  { id: 'velvet-trout', name: 'Velvet Trout', shape: 'trout', body: '#7a5c8f', belly: '#d9c6e8', fin: '#4e3866', pattern: 'spots', minKg: 0.7, maxKg: 3.0, value: 46, fight: 1.25, rarity: 0.6, spots: { pier: 3, reeds: 3, rocks: 7 }, phases: { dusk: 6, midnight: 3, dawn: 7 } },
  { id: 'indigo-eel', name: 'Indigo Eel', shape: 'eel', body: '#2e3a8f', belly: '#7d8fe0', fin: '#1b2360', pattern: 'glowdot', minKg: 0.9, maxKg: 4.2, value: 58, fight: 1.35, rarity: 0.5, spots: { pier: 4, reeds: 5, rocks: 4 }, phases: { dusk: 1, midnight: 9, dawn: 1 } },
  { id: 'pearl-mullet', name: 'Pearl Mullet', shape: 'herring', body: '#d8dce6', belly: '#ffffff', fin: '#9aa3b8', pattern: 'scales', minKg: 0.6, maxKg: 2.4, value: 44, fight: 1.1, rarity: 0.55, spots: { pier: 6, reeds: 2, rocks: 6 }, phases: { dusk: 3, midnight: 6, dawn: 6 } },
  { id: 'ember-koi', name: 'Ember Koi', shape: 'koi', body: '#e4572e', belly: '#ffd9a8', fin: '#b23a1a', pattern: 'patches', minKg: 1.2, maxKg: 5.0, value: 82, fight: 1.2, rarity: 0.38, spots: { pier: 2, reeds: 8, rocks: 1 }, phases: { dusk: 8, midnight: 2, dawn: 5 } },
  { id: 'starbelly', name: 'Starbelly', shape: 'bream', body: '#26356e', belly: '#aebfff', fin: '#141f47', pattern: 'stars', minKg: 0.5, maxKg: 2.0, value: 74, fight: 0.95, rarity: 0.4, spots: { pier: 6, reeds: 2, rocks: 5 }, phases: { dusk: 0, midnight: 10, dawn: 0 } },
  { id: 'midnight-gar', name: 'Midnight Gar', shape: 'pike', body: '#1f2a3a', belly: '#5d7186', fin: '#0e1622', pattern: 'stripe', minKg: 1.5, maxKg: 6.5, value: 96, fight: 1.7, rarity: 0.34, spots: { pier: 5, reeds: 3, rocks: 6 }, phases: { dusk: 1, midnight: 9, dawn: 1 } },
  { id: 'rock-lanternfish', name: 'Rock Lanternfish', shape: 'perch', body: '#8f4a2d', belly: '#e8a56b', fin: '#5c2c16', pattern: 'glowdot', minKg: 0.8, maxKg: 3.4, value: 88, fight: 1.45, rarity: 0.36, spots: { pier: 1, reeds: 1, rocks: 9 }, phases: { dusk: 4, midnight: 7, dawn: 3 } },
  { id: 'silver-ribbonfish', name: 'Silver Ribbonfish', shape: 'eel', body: '#c9d4e8', belly: '#f4f8ff', fin: '#e4572e', pattern: 'stripe', minKg: 1.0, maxKg: 4.6, value: 110, fight: 1.55, rarity: 0.3, spots: { pier: 7, reeds: 1, rocks: 5 }, phases: { dusk: 2, midnight: 7, dawn: 4 } },
  { id: 'shadow-sturgeon', name: 'Shadow Sturgeon', shape: 'sturgeon', body: '#3a4452', belly: '#8b98a8', fin: '#232b36', pattern: 'plates', minKg: 3.0, maxKg: 11.0, value: 170, fight: 2.1, rarity: 0.2, spots: { pier: 4, reeds: 2, rocks: 7 }, phases: { dusk: 2, midnight: 8, dawn: 2 } },
  { id: 'firstlight-salmon', name: 'Firstlight Salmon', shape: 'trout', body: '#d96f5a', belly: '#f6cdb4', fin: '#9c4230', pattern: 'spots', minKg: 2.0, maxKg: 7.5, value: 190, fight: 1.95, rarity: 0.2, spots: { pier: 5, reeds: 3, rocks: 6 }, phases: { dusk: 1, midnight: 1, dawn: 10 } },
  { id: 'king-tide-marlin', name: 'King Tide Marlin', shape: 'marlin', body: '#1d4e89', belly: '#bcd9f7', fin: '#f2c14e', pattern: 'stripe', minKg: 6.0, maxKg: 18.0, value: 340, fight: 2.6, rarity: 0.1, spots: { pier: 8, reeds: 0, rocks: 5 }, phases: { dusk: 3, midnight: 6, dawn: 3 } },
];

// Pick which species takes the bait: spot, hour, cast distance and lure all
// tilt the table, so moving spots and upgrading gear visibly change the catch.
export function pickSpecies(rng, spotId, phase, castMetres, lureRare) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    const depthBonus = castMetres > 34 && s.maxKg > 3 ? 1.8 : castMetres < 16 && s.maxKg < 1.5 ? 1.6 : 1;
    const rareBonus = s.rarity < 0.45 ? lureRare : 1;
    const w = s.rarity * (s.spots[spotId] ?? 0) * (s.phases[phase] ?? 0) * depthBonus * rareBonus;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeight(rng, species) {
  const t = Math.pow(rng(), 1.6); // most fish modest, a few real trophies
  return species.minKg + (species.maxKg - species.minKg) * t;
}

export function valueOf(species, kg) {
  const sizeShare = (kg - species.minKg) / Math.max(0.01, species.maxKg - species.minKg);
  return Math.max(2, Math.round(species.value * (0.55 + sizeShare * 1.1)));
}
