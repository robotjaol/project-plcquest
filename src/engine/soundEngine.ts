/**
 * Web Audio API synthesizer for PLC QUEST joyful audio feedback.
 * Zero external audio assets required; handles browser autoplay policies safely.
 */

let audioCtx: AudioContext | null = null;
let globalSoundEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  globalSoundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return globalSoundEnabled;
}

function getContext(): AudioContext | null {
  if (!globalSoundEnabled || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay blocks until next gesture
    });
  }
  return audioCtx;
}

/** Gentle tactile pop for taps, wardrobe picks, and mascot hello. */
export function playTap(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

/** Sparkling joyful bell chime (correct answers, mascot wave, equip item). */
export function playBell(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const tones = [
    { freq: 880, delay: 0, dur: 0.42, vol: 0.14 },
    { freq: 1318.5, delay: 0.075, dur: 0.55, vol: 0.12 },
    { freq: 1760, delay: 0.075, dur: 0.38, vol: 0.06 },
  ];

  for (const t of tones) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(t.freq, now + t.delay);

    gain.gain.setValueAtTime(0.0001, now + t.delay);
    gain.gain.linearRampToValueAtTime(t.vol, now + t.delay + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + t.delay + t.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + t.delay);
    osc.stop(now + t.delay + t.dur + 0.02);
  }

  // Subtle shimmering harmonic overtone
  const shimmer = ctx.createOscillator();
  const sGain = ctx.createGain();
  shimmer.type = 'sine';
  shimmer.frequency.setValueAtTime(2637, now + 0.08);
  sGain.gain.setValueAtTime(0.0001, now + 0.08);
  sGain.gain.linearRampToValueAtTime(0.045, now + 0.095);
  sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
  shimmer.connect(sGain);
  sGain.connect(ctx.destination);
  shimmer.start(now + 0.08);
  shimmer.stop(now + 0.55);
}

/** Joyful brassy mini trumpet fanfare (lesson complete, onboarding, celebrate button). */
export function playTrumpet(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1900, now);
  filter.Q.setValueAtTime(1.4, now);
  filter.connect(ctx.destination);

  // Cheerful fanfare notes: G4 -> C5 -> E5 -> G5!
  const notes = [
    { freq: 392.0, start: 0.0, dur: 0.12, vol: 0.1 },
    { freq: 523.25, start: 0.11, dur: 0.12, vol: 0.11 },
    { freq: 659.25, start: 0.22, dur: 0.13, vol: 0.12 },
    { freq: 783.99, start: 0.34, dur: 0.42, vol: 0.14 },
    { freq: 523.25, start: 0.34, dur: 0.42, vol: 0.07 },
    { freq: 659.25, start: 0.34, dur: 0.42, vol: 0.07 },
  ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(n.freq, now + n.start);
    osc2.frequency.setValueAtTime(n.freq * 1.003, now + n.start);

    gain.gain.setValueAtTime(0.0001, now + n.start);
    gain.gain.linearRampToValueAtTime(n.vol, now + n.start + 0.025);
    gain.gain.setValueAtTime(n.vol * 0.85, now + n.start + n.dur * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(filter);

    osc.start(now + n.start);
    osc2.start(now + n.start);
    osc.stop(now + n.start + n.dur + 0.03);
    osc2.stop(now + n.start + n.dur + 0.03);
  }
}

/** Gentle, encouraging woodblock tone for incorrect answers (never harsh). */
export function playSoftOops(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}
