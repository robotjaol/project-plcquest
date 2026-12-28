/**
 * Web Audio API synthesizer for PLC QUEST joyful & industrial tactile audio feedback.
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
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay blocks until next user gesture
    });
  }
  return audioCtx;
}

/** Crisp mechanical switch / pushbutton click using filtered noise + short body resonance. */
export function playSwitchClick(on = true): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Short micro-burst noise for tactile snap
  const bufferSize = Math.floor(ctx.sampleRate * 0.018);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const hp = ctx.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.setValueAtTime(on ? 2400 : 1700, now);
  hp.Q.setValueAtTime(2.2, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.16, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

  noise.connect(hp);
  hp.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);

  // Subtle plastic body click
  const osc = ctx.createOscillator();
  const oGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(on ? 380 : 280, now);
  osc.frequency.exponentialRampToValueAtTime(on ? 140 : 100, now + 0.028);
  oGain.gain.setValueAtTime(0.12, now);
  oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
  osc.connect(oGain);
  oGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.036);
}

/** Authentic electromagnetic relay / contactor clack when coils energize or release. */
export function playRelayClick(energized = true): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const strikes = energized ? [0, 0.016] : [0];
  strikes.forEach((delay, idx) => {
    const t = now + delay;
    const bufferSize = Math.floor(ctx.sampleRate * 0.024);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.18));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(energized ? (idx === 0 ? 1150 : 2600) : 900, t);
    filter.Q.setValueAtTime(3.0, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(energized ? (idx === 0 ? 0.15 : 0.1) : 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.026);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(t);

    // Metallic armature thump
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(energized ? 210 : 155, t);
    thump.frequency.exponentialRampToValueAtTime(68, t + 0.036);
    tGain.gain.setValueAtTime(energized ? 0.13 : 0.08, t);
    tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(t);
    thump.stop(t + 0.046);
  });
}

/** Crisp, joyful success pop + sparkling rising harmonic ping. */
export function playSuccessPop(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const pop = ctx.createOscillator();
  const pGain = ctx.createGain();
  pop.type = 'sine';
  pop.frequency.setValueAtTime(420, now);
  pop.frequency.exponentialRampToValueAtTime(980, now + 0.065);
  pGain.gain.setValueAtTime(0.001, now);
  pGain.gain.linearRampToValueAtTime(0.18, now + 0.012);
  pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  pop.connect(pGain);
  pGain.connect(ctx.destination);
  pop.start(now);
  pop.stop(now + 0.12);

  const sparkle = ctx.createOscillator();
  const sGain = ctx.createGain();
  sparkle.type = 'triangle';
  sparkle.frequency.setValueAtTime(1318.5, now + 0.04);
  sparkle.frequency.exponentialRampToValueAtTime(1568, now + 0.16);
  sGain.gain.setValueAtTime(0.001, now + 0.04);
  sGain.gain.linearRampToValueAtTime(0.11, now + 0.055);
  sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  sparkle.connect(sGain);
  sGain.connect(ctx.destination);
  sparkle.start(now + 0.04);
  sparkle.stop(now + 0.3);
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
