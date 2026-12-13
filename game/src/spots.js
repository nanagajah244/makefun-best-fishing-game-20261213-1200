// spots.js — the three places to stand on the pier, and how the sky changes
// from dusk to midnight to dawn.
export const SPOTS = [
  {
    id: 'pier', name: 'Pier End', key: '1',
    blurb: 'Deep water off the lanterns. Big fish cruise the moon-path.',
    castMin: 14, castMax: 46, bobberX: [560, 1160],
  },
  {
    id: 'reeds', name: 'Reed Shallows', key: '2',
    blurb: 'Warm shallows in the reeds. Koi, pikelets and glass catfish.',
    castMin: 8, castMax: 30, bobberX: [520, 980],
  },
  {
    id: 'rocks', name: 'Rock Drop-off', key: '3',
    blurb: 'A cold shelf falls away. Trout, sturgeon and lanternfish.',
    castMin: 12, castMax: 42, bobberX: [580, 1140],
  },
];

// Sky and water palettes per phase; render.js lerps between them as the
// night clock runs, so the whole scene carries the hour.
export const PHASE_LOOKS = {
  dusk: {
    skyTop: '#2b2a5e', skyMid: '#7a4470', skyLow: '#e88a4e',
    waterTop: '#3d4a7a', waterDeep: '#141c3d', moon: 0.35, stars: 0.35,
    label: 'DUSK — herring and koi feed',
  },
  midnight: {
    skyTop: '#060a24', skyMid: '#101736', skyLow: '#27356b',
    waterTop: '#1b2a52', waterDeep: '#070d26', moon: 1, stars: 1,
    label: 'MIDNIGHT — eels, gar and starbellies',
  },
  dawn: {
    skyTop: '#3a4a86', skyMid: '#b06a7e', skyLow: '#ffb26b',
    waterTop: '#46598c', waterDeep: '#182448', moon: 0.15, stars: 0.08,
    label: 'DAWN — firstlight salmon run',
  },
};

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) ?? SPOTS[0];
}
