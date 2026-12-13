import { describe, expect, it } from 'vitest';
import { normalizeGif, normalizeOEmbed, parseRedGifsId } from './redgifs.js';

describe('RedGifs helpers', () => {
  it('accepts watch URLs, embed URLs, and bare ids', () => {
    expect(parseRedGifsId('https://www.redgifs.com/watch/SomeExample123')).toBe('someexample123');
    expect(parseRedGifsId('https://redgifs.com/ifr/exampleid?foo=bar')).toBe('exampleid');
    expect(parseRedGifsId('ExampleID')).toBe('exampleid');
  });

  it('rejects unrelated hosts and invalid values', () => {
    expect(parseRedGifsId('https://example.com/watch/exampleid')).toBeNull();
    expect(parseRedGifsId('not a valid id')).toBeNull();
  });

  it('normalizes playback metadata and attribution links', () => {
    const item = normalizeGif({
      id: 'exampleid',
      userName: 'creator',
      duration: 12,
      urls: {
        sd: 'https://media.redgifs.com/example-mobile.mp4',
        thumbnail: 'https://media.redgifs.com/example-mobile.jpg',
      },
      tags: ['Tag'],
    });
    expect(item.video).toContain('.mp4');
    expect(item.creator).toBe('creator');
    expect(item.watchUrl).toBe('https://www.redgifs.com/watch/exampleid');
  });

  it('normalizes browser-friendly oEmbed imports', () => {
    const item = normalizeOEmbed('exampleid', {
      title: 'Example Porn GIF',
      thumbnail_url: 'https://media.redgifs.com/ExampleId-poster.jpg',
      html: "<iframe src='https://www.redgifs.com/ifr/exampleid'></iframe>",
      width: 1920,
      height: 1080,
    });
    expect(item.video).toBe('https://media.redgifs.com/ExampleId-mobile.mp4');
    expect(item.hdVideo).toBe('https://media.redgifs.com/ExampleId.mp4');
    expect(item.embedUrl).toBe('https://www.redgifs.com/ifr/exampleid');
    expect(item.tags).toEqual(['Example']);
  });
});
