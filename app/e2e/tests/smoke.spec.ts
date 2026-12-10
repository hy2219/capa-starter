import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { expect, test } from '@playwright/test';

test('SKEL-01: 확인 화면에 시험용 응답 한 건이 표시된다', async ({
  page,
  request,
}) => {
  await page.goto('/');

  await expect(page).toHaveURL('/');
  await expect(
    page.getByRole('heading', { name: '시험용 연결 확인' }),
  ).toBeVisible();
  await expect(page.getByText('시험용 응답입니다.')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('127.0.0.1');
  await expect(page.locator('body')).not.toContainText('STANDIN_API_URL');

  const screenshotPath = resolve(
    '..',
    '.scratch',
    'playwright-evidence',
    'skel-01-confirmation.png',
  );
  await mkdir(dirname(screenshotPath), { recursive: true });
  await page.locator('body').screenshot({ path: screenshotPath });

  // Given a running confirmation screen, When disallowed paths are requested,
  // Then each request is refused without caching.
  const deniedResponses = await Promise.all([
    request.get('/other'),
    request.get('/connection'),
  ]);

  for (const response of deniedResponses) {
    expect(response.status()).toBe(403);
    expect(response.headers()['cache-control']).toBe('no-store');
  }
});
