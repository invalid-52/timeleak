import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  const executablePath =
    process.env.CHROME_PATH ||
    (process.platform === 'win32' &&
      [
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      ].find(existsSync)) ||
    undefined;
  browser = await chromium.launch({ executablePath });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const url = 'http://127.0.0.1:' + server.httpServer.address().port;
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text());
  });
  page.on('request', (req) => {
    if (/^https?:/.test(req.url()) && new URL(req.url()).origin !== url)
      errors.push('External request: ' + req.url());
  });
  await page.goto(url);
  const button = (name) => page.getByRole('button', { name, exact: true });
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      'Page overflow at ' + width,
    );
    if (process.env.CAPTURE_SCREENSHOTS && [390, 1440].includes(width)) {
      mkdirSync('docs', { recursive: true });
      await page.screenshot({ path: 'docs/timeleak-' + width + '.png' });
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await button('Open navigation menu').click();
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByText('Explore').click();
  assert.match(page.url(), /#explore$/);
  await button('Appearance').click();
  for (const theme of ['paper', 'midnight', 'monochrome', 'system', 'obsidian']) {
    await page.getByLabel('Theme palette').selectOption(theme);
    if (theme !== 'system')
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
  }
  for (const [id, value] of [
    ['accent-select', 'cyan'],
    ['density-select', 'compact'],
    ['motion-select', 'off'],
    ['unit-format-select', 'decimal'],
    ['locale-select', 'de-DE'],
  ])
    await page.locator('#' + id).selectOption(value);
  await page.locator('#report-title-input').fill('A typical day');
  await button('Reset appearance').click();
  await page.keyboard.press('Escape');
  assert.equal(await button('Appearance').evaluate((e) => e === document.activeElement), true);
  await page.locator('#daily-hours-input').fill('2');
  await page.reload();
  assert.match(await page.getByTestId('daily-screen-display').innerText(), /2h 00m/);
  await button('By category').click();
  await page.getByLabel('Category 1 name').fill('Evening reading');
  await page.getByLabel('Evening reading minutes per day').fill('65');
  assert.match(await page.getByTestId('daily-screen-display').innerText(), /3h 35m/);
  await page.setViewportSize({ width: 320, height: 740 });
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    320,
    'Category editor overflow',
  );
  await button('+ Add activity category').click();
  await page.getByLabel('Category 6 name').fill('A walk');
  await page.getByLabel('A walk icon').selectOption('outdoors');
  await page.getByLabel('A walk color').selectOption('var(--chart-2)');
  await button('Move A walk up').click();
  assert.equal(await page.getByLabel('Category 5 name').inputValue(), 'A walk');
  await button('Remove A walk').click();
  await button('Awake only').click();
  await button('Show hours in center').click();
  for (const name of ['Week', 'Month', 'Year (365)'])
    await page
      .getByRole('group', { name: 'Mosaic view' })
      .getByRole('button', { name, exact: true })
      .click();
  for (const name of ['1 week', '1 month', '5 years', 'Custom']) await button(name).click();
  await page.locator('#custom-horizon-years').fill('50');
  await page.getByLabel(/Long-range planning horizon/).check();
  await page.locator('#target-age-input').fill('25');
  assert.match(
    await page
      .locator('[aria-label^="Constant-rate cumulative projection"]')
      .getAttribute('aria-label'),
    /current rate 0 hours/,
  );
  await button('1 year').click();
  await page.locator('#proj-scrub').focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#proj-scrub').inputValue(), '0');
  await button('Allocate 100%').click();
  await page.locator('#alloc-rest').focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#alloc-rest').inputValue(), '0');
  await button('-15m / day').click();
  assert.match(await page.getByTestId('reallocated-annual-hours').innerText(), /91 h/);
  await page.locator('#scenario-name-input').fill('Reading break');
  await page.getByRole('button', { name: /Save scenario/ }).click();
  await page.locator('#target-daily-input').fill('0');
  await page.getByRole('button', { name: /^Reading break/ }).click();
  assert.equal(await page.locator('#reduction-slider').inputValue(), '15');
  await button('Remove saved scenario Reading break').click();
  await button('Preview PNG').click();
  assert.equal(
    await page.getByAltText('Generated TIMELEAK report preview').evaluate((e) => e.naturalWidth),
    1200,
  );
  await button('-30m / day').click();
  assert.equal(await page.getByAltText('Generated TIMELEAK report preview').count(), 0);
  for (const name of ['Export CSV', 'Export JSON', 'Download PNG report']) {
    const [download] = await Promise.all([page.waitForEvent('download'), button(name).click()]);
    assert.equal(await download.failure(), null);
    if (name === 'Export JSON') {
      await page.getByLabel('Import TIMELEAK JSON file').setInputFiles(await download.path());
      await page.getByText('Imported configuration successfully.').waitFor();
    }
  }
  await page.getByRole('button', { name: /Add custom goal/i }).click();
  await page.locator('#goal-name').fill('Sketching');
  await button('Save goal').click();
  await button('Edit Sketching').click();
  await page.locator('#goal-hours').fill('0.25');
  await button('Save goal').click();
  await button('Remove Sketching').click();
  await page.getByRole('button', { name: /Add custom goal/i }).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(), 0);
  await button('Appearance').click();
  await page.getByLabel(/Do not save on this device/).check();
  assert.equal(await page.evaluate(() => localStorage.getItem('timeleak_state_v1')), null);
  page.once('dialog', (dialog) => dialog.accept());
  await button('Reset all data').click();
  await page.keyboard.press('Escape');
  assert.match(await page.getByTestId('daily-screen-display').innerText(), /4h 00m/);
  await page.context().setOffline(true);
  await page.locator('#daily-minutes-input').fill('17');
  assert.match(await page.getByTestId('daily-screen-display').innerText(), /4h 17m/);
  await page.context().setOffline(false);
  assert.deepEqual(errors, []);
  console.log(
    'Passed seven viewport checks and production interaction, persistence, report, keyboard and network smoke tests.',
  );
} finally {
  await browser?.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
