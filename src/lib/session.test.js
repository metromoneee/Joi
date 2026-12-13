import { describe, expect, it } from 'vitest';
import {
  createSession,
  formatTime,
  pickLight,
  pickNextIndex,
  randomLightDuration,
  sessionReducer,
} from './session.js';

const settings = {
  duration: 10,
  minLight: 5,
  maxLight: 10,
  greenChance: 50,
  yellowEnabled: false,
  sound: false,
};
const playlist = [{ id: 'one' }, { id: 'two' }, { id: 'three' }];

describe('session rules', () => {
  it('uses the configured green probability when yellow is disabled', () => {
    expect(pickLight(settings, () => 0.49)).toBe('green');
    expect(pickLight(settings, () => 0.5)).toBe('red');
  });

  it('reserves a yellow-light share when enabled', () => {
    expect(pickLight({ ...settings, yellowEnabled: true }, () => 0.1)).toBe('yellow');
    expect(pickLight({ ...settings, yellowEnabled: true }, () => 0.2)).toBe('green');
    expect(pickLight({ ...settings, yellowEnabled: true }, () => 0.9)).toBe('red');
  });

  it('keeps random light durations inside the configured range', () => {
    expect(randomLightDuration(settings, () => 0)).toBe(5);
    expect(randomLightDuration(settings, () => 1)).toBe(10);
  });

  it('avoids immediate repeats when more than one clip exists', () => {
    expect(pickNextIndex(playlist, 1, () => 0.4)).toBe(2);
    expect(pickNextIndex([{ id: 'one' }], 0, () => 0)).toBe(0);
  });

  it('advances clips and tracks light counts', () => {
    const initial = createSession(playlist, settings, () => 0.1);
    const next = sessionReducer(initial, { type: 'SKIP' });
    expect(next.clips).toBe(2);
    expect(next.currentIndex).not.toBe(initial.currentIndex);
    expect(next.lightCounts.green + next.lightCounts.red).toBe(2);
  });

  it('pauses without consuming session time', () => {
    const initial = createSession(playlist, settings, () => 0.1);
    const paused = sessionReducer(initial, { type: 'TOGGLE_PAUSE' });
    expect(sessionReducer(paused, { type: 'TICK', seconds: 1 })).toBe(paused);
    expect(paused.status).toBe('paused');
  });

  it('ends at the configured session duration', () => {
    const initial = createSession(playlist, { ...settings, duration: 1 }, () => 0.1);
    const ended = sessionReducer(initial, { type: 'TICK', seconds: 60 });
    expect(ended.status).toBe('ended');
    expect(ended.elapsed).toBe(60);
  });
});

describe('formatTime', () => {
  it('formats short and long durations', () => {
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(3661)).toBe('1:01:01');
  });
});
