import { expect, test } from 'vitest';

import { isScreenAccessAllowed } from '../screen-access';

test('denies every request except reading the approved screen and safe framework assets', () => {
  const allowedRequests = [
    { method: 'GET', pathname: '/' },
    { method: 'HEAD', pathname: '/' },
    { method: 'GET', pathname: '/_next/static/chunks/app.js' },
    { method: 'HEAD', pathname: '/_next/static/css/app.css' },
  ];
  const deniedRequests = [
    { method: 'POST', pathname: '/' },
    { method: 'PUT', pathname: '/_next/static/chunks/app.js' },
    { method: 'OPTIONS', pathname: '/' },
    { method: 'GET', pathname: '/connection' },
    { method: 'GET', pathname: '/api/connection' },
    { method: 'GET', pathname: '/_next/image' },
    { method: 'GET', pathname: '/_next/data/app.json' },
    { method: 'GET', pathname: '/other' },
    { method: 'GET', pathname: '/other/' },
    { method: 'GET', pathname: '//' },
    { method: 'GET', pathname: '/_next/static/' },
    { method: 'GET', pathname: '/_next/static//app.js' },
    { method: 'GET', pathname: '/_next/static/../secret' },
    { method: 'GET', pathname: '/_next/static/%2Fsecret' },
    { method: 'GET', pathname: '/_next/static/app%2fsecret.js' },
    { method: 'GET', pathname: '/_next/static/app.js/' },
  ];

  for (const request of allowedRequests) {
    expect(isScreenAccessAllowed(request.method, request.pathname)).toBe(true);
  }

  for (const request of deniedRequests) {
    expect(isScreenAccessAllowed(request.method, request.pathname)).toBe(false);
  }
});
