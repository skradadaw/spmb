/**
 * Short beeps for Scan Kehadiran results, generated with Web Audio so no audio file is needed.
 * Browsers only allow sound after a user gesture, so `unlock` must be called from one
 * (the "Mulai scan" or "Catat" button). Without Web Audio every call does nothing.
 */

import type { ScanAttendanceResult } from './actions/scanAttendanceAction';

type Outcome = ScanAttendanceResult['outcome'];
type Tone = { frequency: number; start: number; duration: number };

/** A rising double beep for Hadir tercatat; one low beep for a rejection. */
const TONES: Record<Outcome, Tone[]> = {
  present: [{ frequency: 880, start: 0, duration: 0.09 }, { frequency: 1320, start: 0.1, duration: 0.12 }],
  rejected: [{ frequency: 220, start: 0, duration: 0.3 }],
};

export type ScanSound = {
  unlock(): void;
  play(kind: Outcome): void;
};

export function createScanSound(): ScanSound {
  let context: AudioContext | null = null;

  return {
    unlock() {
      try {
        const AudioContextConstructor = globalThis.AudioContext
          ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextConstructor) return;
        context ??= new AudioContextConstructor();
        if (context.state === 'suspended') void context.resume();
      } catch {
        // No sound, but scanning still works.
      }
    },
    play(kind) {
      if (!context) return;
      try {
        const now = context.currentTime;
        for (const tone of TONES[kind]) {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = tone.frequency;
          gain.gain.setValueAtTime(0.25, now + tone.start);
          gain.gain.exponentialRampToValueAtTime(0.001, now + tone.start + tone.duration);
          oscillator.connect(gain).connect(context.destination);
          oscillator.start(now + tone.start);
          oscillator.stop(now + tone.start + tone.duration);
        }
      } catch {
        // A failed beep must never break recording attendance.
      }
    },
  };
}
