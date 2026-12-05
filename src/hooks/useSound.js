import { useState, useEffect, useCallback, useRef } from "react";
import { STORAGE_KEYS } from "../constants";

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(ctx, { freq, endFreq, duration, type = "sine", gain = 0.08, delay = 0 }) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  }

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function triggerSynthEffect(effect) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (effect) {
      case "click":
        playTone(ctx, { freq: 520, endFreq: 320, duration: 0.045, type: "triangle", gain: 0.05 });
        break;
      case "hint":
        playTone(ctx, { freq: 660, endFreq: 880, duration: 0.11, type: "sine", gain: 0.06 });
        break;
      case "correct":
        playTone(ctx, { freq: 523.25, duration: 0.1, type: "sine", gain: 0.07 });
        playTone(ctx, { freq: 659.25, duration: 0.14, type: "sine", gain: 0.07, delay: 0.07 });
        break;
      case "wrong":
        playTone(ctx, { freq: 185, endFreq: 120, duration: 0.14, type: "triangle", gain: 0.08 });
        break;
      case "win":
        playTone(ctx, { freq: 523.25, duration: 0.12, type: "sine", gain: 0.07 });
        playTone(ctx, { freq: 659.25, duration: 0.12, type: "sine", gain: 0.07, delay: 0.08 });
        playTone(ctx, { freq: 783.99, duration: 0.14, type: "sine", gain: 0.08, delay: 0.16 });
        playTone(ctx, { freq: 1046.5, duration: 0.24, type: "sine", gain: 0.08, delay: 0.24 });
        break;
      case "lose":
        playTone(ctx, { freq: 311.13, endFreq: 261.63, duration: 0.16, type: "triangle", gain: 0.07 });
        playTone(ctx, { freq: 246.94, endFreq: 174.61, duration: 0.28, type: "triangle", gain: 0.07, delay: 0.15 });
        break;
      default:
        playTone(ctx, { freq: 440, duration: 0.04, type: "sine", gain: 0.04 });
    }
  } catch {
    // Ignore audio context errors
  }
}

export function useSound() {
  // Muted by default on first visit; persists user toggle
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
      return saved !== null ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SOUND_ENABLED,
        JSON.stringify(soundEnabled)
      );
    } catch {
      // Ignore storage errors
    }
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        triggerSynthEffect("click");
      }
      return next;
    });
  }, []);

  const playSound = useCallback((effect = "click") => {
    if (!soundRef.current) return;
    triggerSynthEffect(effect);
  }, []);

  return {
    soundEnabled,
    toggleSound,
    playSound,
  };
}

export default useSound;
