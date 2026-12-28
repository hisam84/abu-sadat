const DEFAULT_AUTH_ORIGIN = 'https://abu-sadat.vercel.app';

export async function onRequest(context) {
  const { request, env } = context;
  const authOrigin = (env.AUTH_ORIGIN || DEFAULT_AUTH_ORIGIN).replace(/\/+$/, '');
  const incomingUrl = new URL(request.url);
  const targetUrl = `${authOrigin}${incomingUrl.pathname}${incomingUrl.search}`;

  const forwardHeaders = new Headers();
  const allowedRequestHeaders = [
    'accept',
    'content-type',
    'cookie',
    'user-agent',
    'accept-language',
  ];
  for (const name of allowedRequestHeaders) {
    const val = request.headers.get(name);
    if (val) forwardHeaders.set(name, val);
  }

  const clientIp = request.headers.get('cf-connecting-ip');
  if (clientIp) {
    forwardHeaders.set('x-forwarded-for', clientIp);
  }

  const init = {
    method: request.method,
    headers: forwardHeaders,
    redirect: 'manual',
  };

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.arrayBuffer();
  }

  const upstream = await fetch(targetUrl, init);

  const responseHeaders = new Headers();
  for (const [key, value] of upstream.headers.entries()) {
    const lower = key.toLowerCase();
    if (lower === 'set-cookie' || lower === 'content-encoding' || lower === 'content-length') {
      continue;
    }
    responseHeaders.set(key, value);
  }

  // Preserve multiple Set-Cookie headers if present
  const setCookies = typeof upstream.headers.getSetCookie === 'function'
    ? upstream.headers.getSetCookie()
    : (upstream.headers.get('set-cookie') ? [upstream.headers.get('set-cookie')] : []);
  for (const cookie of setCookies) {
    responseHeaders.append('Set-Cookie', cookie);
  }

  // Never cache auth/password verification responses
  responseHeaders.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  responseHeaders.set('Pragma', 'no-cache');

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
