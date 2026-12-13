const API_ROOT = '/api/redgifs';

async function apiRequest(path) {
  let response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new Error('Could not connect to the media server. Check your connection and try again.');
  }

  if (!response.ok) {
    const error = new Error(
      response.status === 429
        ? 'RedGifs is receiving too many requests. Wait a moment and try again.'
        : 'The RedGifs library could not be loaded. Please try again.',
    );
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export function normalizeGif(gif) {
  if (!gif?.id || !gif?.urls) return null;
  const video = gif.urls.sd || gif.urls.hd;
  const poster = gif.urls.poster || gif.urls.thumbnail;
  if (!video) return null;

  return {
    id: gif.id,
    providerId: gif.id,
    source: 'redgifs',
    playback: 'video',
    title: gif.title || '',
    creator: gif.userName || 'RedGifs creator',
    duration: Number(gif.duration) || 0,
    width: Number(gif.width) || 16,
    height: Number(gif.height) || 9,
    likes: Number(gif.likes) || 0,
    views: Number(gif.views) || 0,
    hasAudio: Boolean(gif.hasAudio),
    tags: Array.isArray(gif.tags) ? gif.tags.slice(0, 8) : [],
    video,
    hdVideo: gif.urls.hd || video,
    poster,
    thumbnail: gif.urls.thumbnail || poster,
    watchUrl: `https://www.redgifs.com/watch/${gif.id}`,
    embedUrl: gif.urls.html || `https://www.redgifs.com/ifr/${gif.id}`,
  };
}

export async function fetchLibrary({ query = '', order = 'trending', page = 1, count = 24 } = {}) {
  const params = new URLSearchParams({
    type: 'g',
    order,
    page: String(page),
    count: String(count),
  });
  if (query.trim()) params.set('tags', query.trim());

  const data = await apiRequest(`/v2/gifs/search?${params.toString()}`);
  return {
    items: (data.gifs || []).map(normalizeGif).filter(Boolean),
    page: Number(data.page) || page,
    pages: Number(data.pages) || 1,
    total: Number(data.total) || 0,
  };
}

export function parseRedGifsId(value) {
  const input = value.trim();
  if (/^[a-z0-9]+$/i.test(input)) return input.toLowerCase();

  try {
    const url = new URL(input);
    const hostname = url.hostname.toLowerCase();
    if (hostname !== 'redgifs.com' && !hostname.endsWith('.redgifs.com')) return null;
    const match = url.pathname.match(/^\/(?:watch|ifr)\/([a-z0-9]+)/i);
    return match ? match[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

export function normalizeOEmbed(id, data) {
  const thumbnail = data.thumbnail_url || '';
  const filename = thumbnail.split('/').pop() || '';
  const base = filename
    .replace(/\.(?:jpg|jpeg|webp)$/i, '')
    .replace(/-(?:poster|mobile)$/i, '');
  if (!base) return null;

  const embedMatch = data.html?.match(/iframe[^>]+src=['"]([^'"]+)['"]/i);
  const title = (data.title || '').replace(/\s+Porn GIF.*$/i, '').trim();
  return {
    id,
    providerId: id,
    source: 'redgifs',
    playback: 'video',
    title: data.title || '',
    creator: data.author_name || 'RedGifs creator',
    duration: Number(data.duration) || 0,
    width: Number(data.width || data.thumbnail_width) || 16,
    height: Number(data.height || data.thumbnail_height) || 9,
    likes: 0,
    views: 0,
    hasAudio: null,
    tags: title ? [title] : [],
    video: `https://media.redgifs.com/${base}-mobile.mp4`,
    hdVideo: `https://media.redgifs.com/${base}.mp4`,
    poster: thumbnail,
    thumbnail,
    watchUrl: `https://www.redgifs.com/watch/${id}`,
    embedUrl: embedMatch?.[1] || `https://www.redgifs.com/ifr/${id}`,
  };
}

export async function fetchGifById(id) {
  const watchUrl = `https://www.redgifs.com/watch/${id}`;
  const response = await fetch(
    `${API_ROOT}/v1/oembed?url=${encodeURIComponent(watchUrl)}`,
    { headers: { Accept: 'application/json' } },
  );
  if (!response.ok) throw new Error('That RedGifs clip is unavailable or private.');
  const data = await response.json();
  const item = normalizeOEmbed(id, data);
  if (!item) throw new Error('That clip does not include playable media.');
  return item;
}
