const API_ROOT = 'https://api.redgifs.com';
const USER_AGENT = 'JOi/1.0';
const allowedApiPaths = new Set(['/v2/gifs/search', '/v1/oembed']);
let accessToken = null;
let tokenExpiresAt = 0;
let tokenRequest = null;

async function getAccessToken(forceRefresh = false) {
  if (!forceRefresh && accessToken && Date.now() < tokenExpiresAt) return accessToken;
  if (tokenRequest && !forceRefresh) return tokenRequest;

  tokenRequest = fetch(`${API_ROOT}/v2/auth/temporary`, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(20000),
  })
    .then(async (response) => {
      if (!response.ok) throw new Error('RedGifs authentication failed');
      const data = await response.json();
      if (!data.token) throw new Error('RedGifs returned no access token');
      accessToken = data.token;
      tokenExpiresAt = Date.now() + 50 * 60 * 1000;
      return accessToken;
    })
    .finally(() => {
      tokenRequest = null;
    });

  return tokenRequest;
}

async function fetchUpstream(apiPath, search, retry = true) {
  const headers = { Accept: 'application/json', 'User-Agent': USER_AGENT };
  if (apiPath === '/v2/gifs/search') {
    headers.Authorization = `Bearer ${await getAccessToken()}`;
  }

  const response = await fetch(`${API_ROOT}${apiPath}${search}`, {
    headers,
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 401 && apiPath === '/v2/gifs/search' && retry) {
    accessToken = null;
    tokenExpiresAt = 0;
    await getAccessToken(true);
    return fetchUpstream(apiPath, search, false);
  }
  return response;
}

export async function proxyRedGifs(request, response, requestUrl) {
  const apiPath = requestUrl.pathname.slice('/api/redgifs'.length);
  if (request.method !== 'GET' || !allowedApiPaths.has(apiPath)) {
    response.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ error: 'API route not found' }));
    return;
  }

  try {
    const upstream = await fetchUpstream(apiPath, requestUrl.search);
    const body = Buffer.from(await upstream.arrayBuffer());
    response.writeHead(upstream.status, {
      'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
    });
    response.end(body);
  } catch {
    if (response.headersSent) return;
    response.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ error: 'RedGifs is temporarily unreachable' }));
  }
}
