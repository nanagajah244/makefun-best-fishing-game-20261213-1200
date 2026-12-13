// audio.js — tiny WebAudio synth: plops, nibble ticks, the strike alarm,
// reel clicks and the catch chime. No audio files, nothing fetched.
let ctx = null;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sound = {
  castWhoosh(muted) { if (!muted) tone(320, 0.35, 'sine', 0.05, 90); },
  plop(muted) { if (!muted) tone(210, 0.18, 'sine', 0.12, 70); },
  nibble(muted) { if (!muted) tone(880, 0.07, 'triangle', 0.05); },
  strike(muted) { if (!muted) { tone(1240, 0.16, 'square', 0.06); tone(1560, 0.22, 'square', 0.05); } },
  reelClick(muted) { if (!muted) tone(1900, 0.03, 'square', 0.02); },
  surge(muted) { if (!muted) tone(140, 0.4, 'sawtooth', 0.05, 70); },
  snap(muted) { if (!muted) tone(2400, 0.25, 'sawtooth', 0.08, 300); },
  splash(muted) { if (!muted) tone(480, 0.3, 'sine', 0.09, 120); },
  catchChime(muted) {
    if (muted) return;
    [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.08), i * 90));
  },
  coin(muted) { if (!muted) tone(1560, 0.12, 'triangle', 0.07, 2090); },
};
