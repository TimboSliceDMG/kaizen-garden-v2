import { useCallback, useRef, useState } from 'react';
import { AUDIO_MUTE_KEY } from '../data/constants';

export interface AudioEngine {
  muted: boolean;
  toggleMute: () => void;
  playDrop: () => void;
  playRake: () => void;
  playChime: () => void;
  playClick: () => void;
  playEvolve: () => void;
}

const PENTATONIC = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

function readInitialMute(): boolean {
  try {
    return localStorage.getItem(AUDIO_MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function useAudioEngine(): AudioEngine {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);
  const [muted, setMuted] = useState<boolean>(readInitialMute);

  const ensureAudioGraph = useCallback((): { ctx: AudioContext; master: GainNode } | null => {
    if (muted) return null;
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.9, ctx.currentTime);

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, ctx.currentTime);
      compressor.release.setValueAtTime(0.15, ctx.currentTime);

      master.connect(compressor);
      compressor.connect(ctx.destination);

      ctxRef.current = ctx;
      masterGainRef.current = master;
      compressorRef.current = compressor;
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
    if (!masterGainRef.current) return null;
    return { ctx: ctxRef.current, master: masterGainRef.current };
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(AUDIO_MUTE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const playDrop = useCallback(() => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    const { ctx, master } = graph;
    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const notes = [587.33, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.055;
      const pitched = freq * jitter;
      osc.frequency.setValueAtTime(pitched * 0.92, t);
      osc.frequency.exponentialRampToValueAtTime(pitched, t + 0.05);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08 / (i + 1), t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }, [ensureAudioGraph]);

  const playRake = useCallback(() => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    const { ctx, master } = graph;
    const now = ctx.currentTime;
    const duration = 0.28;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.linearRampToValueAtTime(1950, now + duration);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(now);
    source.stop(now + duration + 0.02);
  }, [ensureAudioGraph]);

  const playChime = useCallback(() => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    const { ctx, master } = graph;
    const now = ctx.currentTime;
    const jitter = 0.96 + Math.random() * 0.08;
    const freq = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)] * jitter;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.58);
  }, [ensureAudioGraph]);

  const playClick = useCallback(() => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    const { ctx, master } = graph;
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(160 * jitter, now + 0.045);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.06);
  }, [ensureAudioGraph]);

  const playEvolve = useCallback(() => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    const { ctx, master } = graph;
    const now = ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.065, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }, [ensureAudioGraph]);

  return { muted, toggleMute, playDrop, playRake, playChime, playClick, playEvolve };
}
