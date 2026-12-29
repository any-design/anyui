import assert from 'node:assert/strict';
import test from 'node:test';

import worker from '../packages/website/worker/index.ts';

test('website worker preserves assets and an existing HTML 404 response', async () => {
  const request = new Request('https://example.test/asset');
  for (const status of [200, 404]) {
    const response = new Response('page', { status, headers: { 'content-type': 'text/html' } });
    const env = { ASSETS: { fetch: async () => response } };
    assert.equal(await worker.fetch(request, env), response);
  }
});

test('website worker loads canonical error routes and preserves the error status', async () => {
  for (const status of [404, 500]) {
    const request = new Request('https://example.test/docs/missing?lang=zh');
    const calls = [];
    const env = {
      ASSETS: {
        async fetch(input) {
          calls.push(input.url);
          if (input === request) {
            if (status === 500) throw new Error('Lookup failed');
            return new Response(null, { status: 404 });
          }
          return new Response('custom ' + status, { headers: { 'content-type': 'text/html' } });
        },
      },
    };
    const response = await worker.fetch(request, env);
    assert.deepEqual(calls, [request.url, 'https://example.test/' + status]);
    assert.equal(response.status, status);
    assert.equal(await response.text(), 'custom ' + status);
  }
});

test('website worker keeps fallback responses usable when error assets fail', async () => {
  for (const status of [404, 500]) {
    for (const method of ['GET', 'HEAD']) {
      const request = new Request('https://example.test/path', { method });
      const env = {
        ASSETS: {
          async fetch(input) {
            if (input === request) return new Response(null, { status });
            if (status === 500) throw new Error('Unavailable');
            return Response.redirect('https://example.test/404');
          },
        },
      };
      const response = await worker.fetch(request, env);
      assert.equal(response.status, status);
      assert.match(response.headers.get('content-type'), /text\/plain/);
      const expected = status === 404 ? 'Not Found' : 'Internal Server Error';
      assert.equal(await response.text(), method === 'HEAD' ? '' : expected);
    }
  }
});
