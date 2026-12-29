interface Env {
  ASSETS: Pick<Fetcher, 'fetch'>;
}

async function errorPage(request: Request, env: Env, status: 404 | 500) {
  // auto-trailing-slash redirects /404.html and /500.html. Asset bindings can
  // return those redirects without following them, leaving an empty body.
  try {
    const page = await env.ASSETS.fetch(new Request(new URL('/' + status, request.url)));
    if (page.ok && page.headers.get('content-type')?.includes('text/html')) {
      return new Response(request.method === 'HEAD' ? null : page.body, {
        status,
        headers: { 'content-type': 'text/html;charset=utf-8' },
      });
    }
  } catch {
    // The static asset binding itself can be unavailable.
  }
  const text = status === 404 ? 'Not Found' : 'Internal Server Error';
  return new Response(request.method === 'HEAD' ? null : text, {
    status,
    headers: { 'content-type': 'text/plain;charset=utf-8' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      const response = await env.ASSETS.fetch(request);
      if (response.status === 404 && !response.headers.get('content-type')?.includes('text/html')) {
        return errorPage(request, env, 404);
      }
      if (response.status === 500) return errorPage(request, env, 500);
      return response;
    } catch {
      return errorPage(request, env, 500);
    }
  },
} satisfies ExportedHandler<Env>;
