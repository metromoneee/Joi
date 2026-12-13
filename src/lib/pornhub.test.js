import { describe, expect, it } from 'vitest';
import { normalizePornhubVideo, parseDuration, parsePornhubId, pornhubAutoplayUrl } from './pornhub.js';

describe('Pornhub helpers', () => {
  it('parses watch URLs, embed URLs, and ph ids', () => {
    expect(parsePornhubId('https://www.pornhub.com/view_video.php?viewkey=ABC123')).toBe('abc123');
    expect(parsePornhubId('https://www.pornhub.org/embed/abc123')).toBe('abc123');
    expect(parsePornhubId('phABC123')).toBe('phabc123');
    expect(parsePornhubId('https://example.com/embed/abc123')).toBeNull();
  });

  it('converts durations to seconds', () => {
    expect(parseDuration('4:35')).toBe(275);
    expect(parseDuration('1:02:03')).toBe(3723);
  });

  it('enables autoplay on official embeds', () => {
    expect(pornhubAutoplayUrl('https://www.pornhub.com/embed/abc123')).toBe('https://www.pornhub.com/embed/abc123?autoplay=1');
  });

  it('normalizes official embed playback metadata', () => {
    const item = normalizePornhubVideo({
      video_id: 'abc123',
      title: 'Example video',
      duration: '4:35',
      views: 100,
      rating: 95,
      thumb: 'https://example.com/thumb.jpg',
      url: 'https://www.pornhub.com/view_video.php?viewkey=abc123',
      pornstars: [{ pornstar_name: 'Creator' }],
      tags: [{ tag_name: 'Tag' }],
    });
    expect(item.id).toBe('pornhub-abc123');
    expect(item.playback).toBe('embed');
    expect(item.embedUrl).toBe('https://www.pornhub.com/embed/abc123');
    expect(item.duration).toBe(275);
    expect(item.creator).toBe('Creator');
  });
});
