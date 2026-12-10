import { NextRequest } from 'next/server';
import { expect, test } from 'vitest';

import { proxy } from '../proxy';

test('enforces default deny in proxy with 403 and no-store', async () => {
  const allowedRequest = new NextRequest('http://localhost:3000/', {
    method: 'GET',
  });
  const deniedRequest = new NextRequest('http://localhost:3000/connection');

  const allowedResponse = await proxy(allowedRequest);
  const deniedResponse = await proxy(deniedRequest);

  expect(allowedResponse.status).toBe(200);
  expect(allowedResponse.headers.get('x-middleware-next')).toBe('1');
  expect(deniedResponse.status).toBe(403);
  expect(deniedResponse.headers.get('cache-control')).toBe('no-store');
  expect(await deniedResponse.text()).toBe('');
  expect(deniedResponse.headers.has('location')).toBe(false);
});
