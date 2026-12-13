import { useEffect, useRef } from 'react';
import { getMetronomeBpm, isMetronomeAudible } from '../lib/metronome.js';

export default function useMetronome({ enabled, status, light, bpm, volume }) {
  const contextRef = useRef(null);
  const audible = isMetronomeAudible(enabled, status, light);
  const effectiveBpm = getMetronomeBpm(light, bpm);
  const normalizedVolume = Math.min(1, Math.max(0, (Number(volume) || 0) / 100));

  useEffect(() => () => {
    if (contextRef.current) contextRef.current.close().catch(() => {});
  }, []);

  useEffect(() => {
    if (!audible) return undefined;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return undefined;
    if (!contextRef.current) contextRef.current = new AudioContext();

    const context = contextRef.current;
    const resume = () => context.resume().catch(() => {});
    resume();
    document.addEventListener('pointerdown', resume, { once: true });

    const secondsPerBeat = 60 / effectiveBpm;
    let beat = 0;
    let nextBeat = context.currentTime + 0.06;

    const playClick = (time, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(index % 4 === 0 ? 1180 : 820, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, normalizedVolume * 0.2), time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(time);
      oscillator.stop(time + 0.07);
    };

    const schedule = () => {
      while (nextBeat < context.currentTime + 0.12) {
        playClick(nextBeat, beat);
        nextBeat += secondsPerBeat;
        beat += 1;
      }
    };

    schedule();
    const timer = window.setInterval(schedule, 25);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('pointerdown', resume);
      if (context.state === 'running') context.suspend().catch(() => {});
    };
  }, [audible, effectiveBpm, normalizedVolume]);
}
