const API_ROOT = 'https://www.pornhub.com/webmasters';
const allowedApiPaths = new Set(['/search', '/video_by_id']);

export async function proxyPornhub(request, response, requestUrl) {
  const apiPath = requestUrl.pathname.slice('/api/pornhub'.length);
  if (request.method !== 'GET' || !allowedApiPaths.has(apiPath)) {
    response.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ error: 'API route not found' }));
    return;
  }

  try {
    const upstream = await fetch(`${API_ROOT}${apiPath}${requestUrl.search}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'JOi/1.0' },
      signal: AbortSignal.timeout(20000),
    });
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
    response.end(JSON.stringify({ error: 'Pornhub is temporarily unreachable' }));
  }
}
