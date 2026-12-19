// TEMPORARY test lock (HTTP Basic Auth) while the site is still being tested.
// The password lives ONLY in the Cloudflare secret SITE_PASSWORD, never in code.
// Any username works. If the secret is missing, the site stays locked.
// To remove the lock: delete this file and the "main", "binding" and
// "run_worker_first" lines in wrangler.jsonc, then deploy.

// Open without password: only the certificate check path.
const OPEN = [/^\/\.well-known\//];

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (OPEN.some((r) => r.test(path)) || (await allowed(request, env.SITE_PASSWORD))) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Password needed. This site is still being tested.', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="BishiSystems test", charset="UTF-8"',
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  },
};

async function allowed(request, password) {
  if (!password) return false;
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  let text;
  try {
    const bytes = Uint8Array.from(atob(header.slice(6).trim()), (c) => c.charCodeAt(0));
    text = new TextDecoder().decode(bytes);
  } catch {
    return false;
  }
  const given = text.slice(text.indexOf(':') + 1);
  const enc = new TextEncoder();
  const [a, b] = await Promise.all(
    [given, password].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))),
  );
  return crypto.subtle.timingSafeEqual(a, b);
}
