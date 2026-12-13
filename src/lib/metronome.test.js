import { describe, expect, it } from 'vitest';
import { getMetronomeBpm, isMetronomeAudible } from './metronome.js';

describe('metronome rules', () => {
  it('uses the configured tempo on green and half tempo on yellow', () => {
    expect(getMetronomeBpm('green', 120)).toBe(120);
    expect(getMetronomeBpm('yellow', 120)).toBe(60);
  });

  it('clamps invalid tempo values', () => {
    expect(getMetronomeBpm('green', 500)).toBe(180);
    expect(getMetronomeBpm('green', 1)).toBe(40);
    expect(getMetronomeBpm('green', null)).toBe(100);
  });

  it('plays only when enabled, running, and not on red', () => {
    expect(isMetronomeAudible(true, 'running', 'green')).toBe(true);
    expect(isMetronomeAudible(true, 'running', 'red')).toBe(false);
    expect(isMetronomeAudible(true, 'paused', 'green')).toBe(false);
    expect(isMetronomeAudible(false, 'running', 'green')).toBe(false);
  });
});
