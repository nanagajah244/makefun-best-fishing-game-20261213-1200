// config.js — every tunable number for one night on the lantern pier.
export const VIEW = { width: 1280, height: 720, waterline: 402 };
export const TITLE = 'LANTERN TIDE';
export const TAGLINE = 'read the bite, work the tension, land 18 species before dawn';

// One night runs dusk -> midnight -> dawn. Each cast and each catch burns
// minutes, so where you fish and when you fish both matter.
export const NIGHT = { startMinute: 18 * 60 + 20, endMinute: 30 * 60 + 10, castMinutes: 14, catchMinutes: 9 };

// Gear tiers the shop sells. Rod lengthens the cast, line raises the tension
// ceiling, lure quickens bites and tempts rarer species.
export const GEAR = {
  rod: [
    { name: 'Bamboo Rod', cast: 1.0, price: 0 },
    { name: 'Willow Rod', cast: 1.16, price: 60 },
    { name: 'Carbon Lantern Rod', cast: 1.34, price: 170 },
    { name: 'Moonwhale Rod', cast: 1.55, price: 420 },
  ],
  line: [
    { name: 'Twine Line', tension: 100, price: 0 },
    { name: 'Braided Line', tension: 122, price: 55 },
    { name: 'Silverwire Line', tension: 148, price: 160 },
    { name: 'Tideglass Line', tension: 180, price: 400 },
  ],
  lure: [
    { name: 'Bread Crumb', bite: 1.0, rare: 1.0, price: 0 },
    { name: 'Glow Worm', bite: 1.25, rare: 1.5, price: 70 },
    { name: 'Ember Moth Lure', bite: 1.5, rare: 2.2, price: 190 },
    { name: 'Moon Pearl Lure', bite: 1.8, rare: 3.4, price: 460 },
  ],
};

export const FIGHT = {
  reelSpeed: 46,        // metres per second while holding, before fish strength
  easeDrift: 7,         // metres the fish wins back while you ease off
  tensionRise: 34,      // tension per second while reeling
  tensionFall: 46,      // tension per second while easing
  surgeTension: 58,     // extra tension rate while the fish surges and you hold
  snapGrace: 0.55,      // seconds pinned at the ceiling before the line snaps
};

export const BITE = {
  waitMin: 2.2, waitMax: 6.5,   // seconds to the first sign, before lure speed
  nibbleChance: 0.72,           // a sign is usually a nibble, not the bite
  strikeWindow: 0.85,           // seconds to strike once the bobber plunges
};

export function formatClock(minuteOfNight) {
  const m = ((minuteOfNight % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(Math.floor(m % 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function phaseAt(minuteOfNight) {
  if (minuteOfNight < 21 * 60 + 40) return 'dusk';
  if (minuteOfNight < 27 * 60 + 20) return 'midnight';
  return 'dawn';
}
