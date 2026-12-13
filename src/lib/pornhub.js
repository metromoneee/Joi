const API_ROOT = '/api/pornhub';

async function apiRequest(path) {
  let response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new Error('Could not connect to the media server. Check your connection and try again.');
  }
  if (!response.ok) throw new Error('The Pornhub library could not be loaded. Please try again.');
  return response.json();
}

export function parseDuration(value) {
  const parts = String(value || '').split(':').map(Number);
  if (!parts.length || parts.some(Number.isNaN)) return 0;
  return parts.reduce((seconds, part) => seconds * 60 + part, 0);
}

export function pornhubAutoplayUrl(url) {
  return `${url}${url.includes('?') ? '&' : '?'}autoplay=1`;
}

export function normalizePornhubVideo(video) {
  if (!video?.video_id || !video?.thumb) return null;
  const tags = [
    ...(video.pornstars || []).map((entry) => entry.pornstar_name),
    ...(video.tags || []).map((entry) => entry.tag_name),
    ...(video.categories || []).map((entry) => entry.category),
  ].filter(Boolean);
  const creator = video.pornstars?.[0]?.pornstar_name || 'Pornhub creator';

  return {
    id: `pornhub-${video.video_id}`,
    providerId: video.video_id,
    source: 'pornhub',
    playback: 'embed',
    title: video.title || 'Pornhub video',
    creator,
    duration: parseDuration(video.duration),
    width: 16,
    height: 9,
    likes: 0,
    views: Number(video.views) || 0,
    rating: Number(video.rating) || 0,
    hasAudio: null,
    tags: [...new Set(tags)].slice(0, 8),
    video: null,
    hdVideo: null,
    poster: video.thumb,
    thumbnail: video.thumb,
    watchUrl: video.url || `https://www.pornhub.com/view_video.php?viewkey=${video.video_id}`,
    embedUrl: `https://www.pornhub.com/embed/${video.video_id}`,
  };
}

const ORDER_MAP = {
  trending: { ordering: 'featured' },
  latest: { ordering: 'newest' },
  top7: { ordering: 'mostviewed', period: 'weekly' },
  top28: { ordering: 'mostviewed', period: 'monthly' },
};

export async function fetchPornhubLibrary({ query = '', order = 'trending', page = 1 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    thumbsize: 'large_hd',
    ...ORDER_MAP[order] || ORDER_MAP.trending,
  });
  if (query.trim()) params.set('search', query.trim());

  const data = await apiRequest(`/search?${params.toString()}`);
  const items = (data.videos || []).map(normalizePornhubVideo).filter(Boolean);
  return {
    items,
    page,
    pages: items.length === 30 ? page + 1 : page,
    total: (page - 1) * 30 + items.length,
  };
}

export function parsePornhubId(value) {
  const input = value.trim();
  if (/^ph[a-z0-9]+$/i.test(input)) return input.toLowerCase();

  try {
    const url = new URL(input);
    const hostname = url.hostname.toLowerCase();
    if (hostname !== 'pornhub.com' && hostname !== 'pornhub.org' && !hostname.endsWith('.pornhub.com') && !hostname.endsWith('.pornhub.org')) return null;
    const viewKey = url.searchParams.get('viewkey');
    if (viewKey && /^[a-z0-9]+$/i.test(viewKey)) return viewKey.toLowerCase();
    const match = url.pathname.match(/^\/embed\/([a-z0-9]+)/i);
    return match ? match[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

export async function fetchPornhubById(id) {
  const params = new URLSearchParams({ id, thumbsize: 'large_hd' });
  const data = await apiRequest(`/video_by_id?${params.toString()}`);
  const item = normalizePornhubVideo(data.video);
  if (!item) throw new Error('That Pornhub video is unavailable or private.');
  return item;
}
