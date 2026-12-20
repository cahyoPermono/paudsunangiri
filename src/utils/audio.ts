// Child-friendly Indonesian Neural Voice Player + Warm Marimba SFX Engine
// Plays bundled id-ID-GadisNeural MP3 clips (100% offline via PWA) with smart Indonesian TTS fallback.

let audioCtx: AudioContext | null = null;
let isMuted = false;
let currentVoiceAudio: HTMLAudioElement | null = null;
const audioCache = new Map<string, HTMLAudioElement>();
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function getCtx(): AudioContext | null {
  if (isMuted) return null;
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function stopVoice() {
  if (currentVoiceAudio) {
    currentVoiceAudio.pause();
    currentVoiceAudio.currentTime = 0;
    currentVoiceAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (muted) {
    stopVoice();
  }
}

export function getMuted(): boolean {
  return isMuted;
}

/**
 * Plays a warm, pre-recorded Indonesian neural voice clip from /audio/<clipId>.mp3.
 * Falls back to Indonesian SpeechSynthesis if playback fails.
 */
export function playVoice(clipId: string, fallbackText?: string) {
  if (isMuted || typeof window === 'undefined') return;
  stopVoice();

  const src = `/audio/${clipId}.mp3`;
  let audio = audioCache.get(src);
  if (!audio) {
    audio = new Audio(src);
    audio.preload = 'auto';
    audioCache.set(src, audio);
  }

  audio.currentTime = 0;
  currentVoiceAudio = audio;
  audio.play().catch(() => {
    if (fallbackText) {
      speak(fallbackText);
    }
  });
}

export type InstrumentType = 'marimba' | 'piano' | 'bell' | 'flute';

// Warm marimba/xylophone-style tone (soft attack + harmonic decay, gentle for toddlers' ears)
export function playMarimbaNote(freq: number, duration = 0.28, volume = 0.24, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  // Soft 2nd harmonic for wooden marimba warmth
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.18, now);
  osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.45);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc1.connect(gain);
  osc2.connect(osc2Gain);
  osc2Gain.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.02);
  osc2.stop(now + duration + 0.02);
}

// Multi-instrument note synthesizer for the Music module
export function playInstrumentNote(
  freq: number,
  instrument: InstrumentType = 'marimba',
  duration = 0.45,
  volume = 0.28,
  delay = 0,
) {
  if (instrument === 'marimba') {
    playMarimbaNote(freq, duration, volume, delay);
    return;
  }

  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;

  if (instrument === 'piano') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gain = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);

    g2.gain.setValueAtTime(0.28, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.7);
    g3.gain.setValueAtTime(0.1, now);
    g3.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.4);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(volume * 0.45, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.25);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    osc3.connect(g3);
    g3.connect(gain);
    gain.connect(ctx.destination);

    const stopAt = now + duration * 1.28;
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
    return;
  }

  if (instrument === 'bell') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const g2 = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.756, now); // Glockenspiel chime overtone

    g2.gain.setValueAtTime(0.22, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.9);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume * 0.95, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.5);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(ctx.destination);

    const stopAt = now + duration * 1.55;
    osc1.start(now);
    osc2.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    return;
  }

  // 'flute' — gentle, warm recorder/flute tone with subtle vibrato
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(5.5, now);
  lfoGain.gain.setValueAtTime(3.5, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume * 0.85, now + 0.06);
  gain.gain.setValueAtTime(volume * 0.8, now + duration * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.15);

  osc.connect(gain);
  gain.connect(ctx.destination);

  const stopAt = now + duration * 1.18;
  osc.start(now);
  lfo.start(now);
  osc.stop(stopAt);
  lfo.stop(stopAt);
}

export function playPop() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(380, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.085);
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playClick() {
  playMarimbaNote(587.33, 0.11, 0.16); // D5 gentle woodblock pop
}

export function playSuccess() {
  // Cheerful kids xylophone chime (C5 - E5 - G5 - C6)
  playMarimbaNote(523.25, 0.22, 0.22, 0);
  playMarimbaNote(659.25, 0.22, 0.22, 0.09);
  playMarimbaNote(783.99, 0.24, 0.22, 0.18);
  playMarimbaNote(1046.5, 0.42, 0.25, 0.27);
}

export function playGentleWrong() {
  // Soft playful "boing-down" (never harsh or scary)
  playMarimbaNote(349.23, 0.16, 0.18, 0);
  playMarimbaNote(293.66, 0.24, 0.16, 0.12);
}

export function playBell() {
  playMarimbaNote(880, 0.65, 0.22, 0);
  playMarimbaNote(1318.5, 0.55, 0.14, 0.05);
}

export function playApplause() {
  const ctx = getCtx();
  if (!ctx) return;
  playSuccess();
  for (let i = 0; i < 6; i++) {
    const bufferSize = Math.floor(ctx.sampleRate * 0.055);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let j = 0; j < bufferSize; j++) {
      data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100 + Math.random() * 500;
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(ctx.currentTime + 0.16 + i * 0.11);
  }
}

/**
 * Smart Indonesian-only TTS fallback (used only for custom student names not in pre-recorded clips).
 */
export function speak(text: string, lang: 'id-ID' | 'ar-SA' | 'en-US' = 'id-ID', rate = 0.94) {
  if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    stopVoice();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    utter.pitch = 1.08;

    const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
    const indonesianVoice =
      voices.find((v) => /gadis|google bahasa indonesia|damayanti/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'id-id') ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2)));

    if (indonesianVoice) {
      utter.voice = indonesianVoice;
    }
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful ignore
  }
}
