import { json, routeRequest } from "./base.ts";

export interface Env {
  ASSETS: Fetcher;
  // Set later for the YouTube search proxy:
  // YT_API_KEY: string;  // → `wrangler secret put YT_API_KEY`
}

// Security headers for the static assets (CSP etc.) live in public/_headers;
// Cloudflare serves assets without invoking the Worker.
export default {
  fetch: (request, env, ctx) => routeRequest(request, env, ctx, handleApi),
} satisfies ExportedHandler<Env>;

async function handleApi(request: Request, _env: Env, _ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);

  // Reserved for the future live search. The client would call
  // /api/search?q=... and the Worker would proxy YouTube Data API v3
  // (search.list) using YT_API_KEY (a Wrangler secret, never shipped to the
  // client) and cache results. Until then this returns 501.
  if (url.pathname === "/api/search") {
    return json({ error: "not_implemented" }, 501);
  }

  return json({ error: "not_found" }, 404);
}
