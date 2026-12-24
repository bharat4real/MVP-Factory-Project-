import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

function getTargets() {
  const appsJson = path.join(process.cwd(), 'dist', 'apps.json');
  if (!fs.existsSync(appsJson)) return ['_template'];
  return JSON.parse(fs.readFileSync(appsJson, 'utf8'));
}

test('portal loads cleanly with links to built MVPs', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await expect(page.locator('h1')).toContainText('MVP Factory');
  const linkCount = await page.locator('a.card').count();
  expect(linkCount).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

for (const slug of getTargets()) {
  test(`mobile smoke: ${slug}`, async ({ page, request }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    await page.goto(`/${slug}/`);

    // Non-empty heading & visible body
    await expect(page.locator('h1')).toBeVisible();

    // No horizontal overflow on mobile viewport
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(overflow, `Horizontal overflow detected on /${slug}/`).toBe(false);

    // Valid PWA manifest
    const manifestRes = await request.get(`/${slug}/manifest.json`);
    expect(manifestRes.ok()).toBe(true);
    const manifest = await manifestRes.json();
    expect(Boolean(manifest.name)).toBe(true);
    expect(Boolean(manifest.start_url)).toBe(true);

    // If default template form exists, verify primary interaction updates result
    const qtyInput = page.locator('#quantity');
    if (await qtyInput.count()) {
      await qtyInput.fill('20');
      await page.locator('#primary-action').click();
      await expect(page.locator('#result-value')).toContainText('550.00');
    }

    expect(errors).toEqual([]);
  });
}
