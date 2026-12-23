import { test, expect, type Page } from '@playwright/test';

async function home(page: Page, hash = '') {
  await page.goto('/' + hash);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') throw new Error(msg.text());
  });
});

test('connected lab rooms, terminal and theme', async ({ page }, info) => {
  await home(page);
  const click = (selector: string) => page.locator(selector).click();
  await expect(page.locator('.lab-room')).toHaveCount(5);
  await expect(page.locator('#code-toggle')).toHaveCount(0);
  await page.locator('.lab-room').first().press('Enter');
  await expect(page.locator('#lab-draw')).toBeVisible();
  await expect(page.locator('#sketch')).toHaveCount(0);
  await expect(page.locator('.room-art')).toHaveCount(1);
  await expect(page.locator('.room-zone')).toHaveCount(5);
  await click('.room-return [href="#lab"]');
  await expect(page.locator('.lab-room').first()).toBeFocused();
  const pin = page.locator('.room-zone[href="#lab-camp"] circle');
  if (info.project.name === 'mobile') await pin.tap();
  else await pin.click();
  await click('#shell-toggle');
  await page.fill('#prompt', 'whoami');
  await page.keyboard.press('Enter');
  await expect(page.locator('#history')).toContainText('explorer');
  await page.keyboard.press('Escape');
  await expect(page.locator('#shell')).toBeHidden();
  await click('.theme');
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/night/);
  if (info.project.name === 'mobile') {
    await click('.menu');
    await page.keyboard.press('Escape');
    await expect(page.locator('nav')).toBeHidden();
    await click('.menu');
  }
  await click('nav a[href="#work"]');
  await expect(page).toHaveURL(/#work$/);
});

test('all case study URLs, content, links and return navigation', async ({ page }) => {
  await home(page);
  await expect(page.locator('.case-links a[href$=".html"], .course-study')).toHaveCount(7);
  for (const id of ['camp', 'draw', 'hub', 'auth', 'movies', 'outbreak', 'cells']) {
    const coursework = ['movies', 'outbreak', 'cells'].includes(id);
    if (coursework) await page.locator('#preview-' + id).click();
    else {
      await page.locator('#title-' + id).click();
      await page
        .locator('#preview-' + id + ' .case-links a')
        .first()
        .click();
    }
    await expect(page).toHaveURL(new RegExp('/' + id + '\\.html$'));
    await expect(page.locator('.case-body section')).toHaveCount(4);
    await expect(page.locator('.case-flow li')).toHaveCount(3);
    if (!coursework) await expect(page.locator('.diagram svg')).toBeVisible();
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect((await page.request.get(new URL(image!).pathname)).ok()).toBe(true);
    expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('.back').click();
    await expect(page).toHaveURL(new RegExp('#preview-' + id + '$'));
    if (!coursework) await expect(page.locator('#sheet-' + id)).toBeVisible();
  }
  const missing = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href^="#"]'), (a) => a.getAttribute('href')!).filter(
      (hash) => !document.getElementById(hash.slice(1)),
    ),
  );
  expect(missing).toEqual([]);
});

test('lab deep links, retry logic, film ranking and permission changes', async ({ page }) => {
  await home(page, '#lab-camp');
  await expect(page.locator('#lab-camp')).toBeVisible();
  await page.click('#drop');
  await expect(page.locator('#drop')).toBeDisabled();
  await expect(page.locator('#advance')).toHaveText('Retry save');
  for (let i = 0; i < 5; i++) await page.click('#advance');
  await expect(page.locator('#advance')).toBeDisabled();
  await page.click('.room-return [href="#lab-movies"]');
  const before = await page.innerText('#ranking');
  await page.locator('#films button').nth(1).click();
  await expect(page.locator('#ranking')).not.toHaveText(before);
  await page.click('.room-return [href="#lab-auth"]');
  await page.click('#roles button:last-child');
  await expect(page.locator('#grants')).not.toContainText('403');
  await page.locator('#grants input').first().uncheck();
  await expect(page.locator('#grants')).toContainText('403');
  await page.goBack();
  await expect(page.locator('#lab-movies')).toBeVisible();
  await page.click('.room-return [href="#lab"]');
  await page.locator('.lab-room[href="#lab-camp"]').click();
  await expect(page.locator('#advance')).toBeDisabled();
  await expect(page.locator('#lab-camp [role=status]')).toContainText('approved');
});

test('whiteboard synchronises, clears and supports keyboard drawing', async ({ page }) => {
  await home(page, '#lab-draw');
  const board = page.locator('canvas').first();
  await page.click('#clear');
  await expect(page.locator('#undo')).toBeDisabled();
  await page.click('#shape');
  await expect(page.locator('#sync')).toHaveText('In sync');
  await page.click('#undo');
  await board.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await board.blur();
  await expect(page.locator('#undo')).toBeEnabled();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const [a, b] = Array.from(document.querySelectorAll('canvas'));
        return (
          a.getContext('2d')!.getImageData(420, 210, 1, 1).data[3] > 0 && a.toDataURL() === b.toDataURL()
        );
      }),
    )
    .toBe(true);
});

test('Night Shift supports keyboard, undo, hints and three solvable circuits', async ({ page }) => {
  await home(page, '#lab-debug');
  const game = page.locator('#lab-debug');
  const status = game.getByRole('status');
  const button = (name: string) => game.getByRole('button', { name, exact: true });
  await expect(status).toContainText('0/3 online');
  await game.locator('[data-cell="5"]').press('Enter');
  await expect(status).toContainText('1/3 online');
  await button('Undo').click();
  await expect(status).toContainText('0 turns');
  for (let level = 0; level < 3; level++) {
    for (let move = 0; move < 35; move++) {
      if (await status.innerText().then((t) => t.includes('3/3 online'))) break;
      await button('Hint').press('Enter');
      await game.locator('.suggested').press('Enter');
    }
    await expect(game.locator('.shift-city .on')).toHaveCount(3);
    await button(level === 2 ? 'Play again' : 'Next block →').click();
  }
  await expect(status).toContainText('First light');
  await game.locator('[data-cell="5"]').click();
  await button('Reset').click();
  await expect(status).toContainText('0 turns');
});

test('project disclosures and playable recordings', async ({ page }) => {
  await home(page);
  await page.locator('.lab-room[href="#lab-draw"]').click();
  await expect(page.locator('#lab-draw')).toBeVisible();
  for (const summary of await page.locator('summary:visible').all()) {
    await summary.click();
    expect(await summary.evaluate((el) => el.parentElement?.hasAttribute('open'))).toBe(true);
  }
  for (const id of ['draw', 'hub']) {
    await page.locator('#title-' + id).click();
    const sheet = page.locator('#sheet-' + id);
    await expect(sheet.getByRole('button', { name: 'Recording' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const video = sheet.locator('video');
    await expect(video).toBeVisible();
    await video.evaluate(async (el: HTMLVideoElement) => {
      el.muted = true;
      await el.play();
      el.pause();
    });
    await expect(video).toHaveJSProperty('controls', true);
    await sheet.getByRole('button', { name: 'Blueprint' }).click();
    await expect(video).toHaveCount(0);
  }
});

test('Melbourne clock and motion controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await home(page);
  const pause = page.locator('#pause-city');
  await pause.click();
  await expect(page.locator('.tram')).toHaveCSS('animation-play-state', 'paused');
  await pause.click();
  await expect(page.locator('.tram')).toHaveCSS('animation-play-state', 'running');
  await expect(page.locator('#mel-time')).toHaveText(/^\d{2}:\d{2}$/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pause).toBeHidden();
  await expect(page.locator('.tram')).toHaveCSS('animation-name', 'none');
});

test('tram crosses in one direction and resets outside the station drawing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await home(page);
  const positions = await page.locator('.tram').evaluate((tram) => {
    const motion = tram.getAnimations()[0];
    motion.pause();
    const { duration, delay } = motion.effect!.getTiming();
    const track = document.querySelector('#bridge-track rect') as SVGRectElement;
    const bounds = track.getBBox();
    const vehicle = (tram as SVGGElement).getBBox();
    return [0, 0.4, 0.40005, 0.5, 0.99999, 1].map((phase) => {
      motion.currentTime = Number(duration) * (1 + phase) + delay!;
      const x = new DOMMatrix(getComputedStyle(tram).transform).e + vehicle.x;
      return { left: x - bounds.x, right: x + vehicle.width - bounds.x, width: bounds.width };
    });
  });
  expect(positions[0].right).toBeLessThan(0);
  for (let i = 1; i < positions.length - 1; i++) {
    expect(positions[i].left).toBeGreaterThan(positions[i - 1].left);
  }
  expect(positions[4].left).toBeGreaterThan(positions[4].width);
  expect(positions[5].right).toBeLessThan(0);
});

test('panorama and project illustrations stay below their headings', async ({ page }) => {
  await home(page);
  await expect(page.locator('.elevation')).toHaveCount(6);
  for (const selector of ['.city-layout']) {
    const layouts = await page.locator(selector).evaluateAll((rows) =>
      rows.map((row) => {
        const [heading, art] = Array.from(row.children, (el) => el.getBoundingClientRect());
        return heading.bottom <= art.top + 1 && art.width > 0;
      }),
    );
    expect(layouts.length).toBeGreaterThan(0);
    expect(layouts.every(Boolean)).toBe(true);
  }
});

test('academic previews link directly to the study and film demo', async ({ page }) => {
  await home(page, '#education');
  await expect(page.locator('.degree-path li')).toHaveCount(2);
  await expect(page.locator('.course-study p')).toHaveCount(3);
  await page.locator('#preview-movies').click();
  await page.locator('a[href="/#lab-movies"]').click();
  await expect(page.locator('#lab-movies')).toBeVisible();
});

test('hero fits the browser and uses contrasting selection colours', async ({ page }, info) => {
  await home(page);
  const sizes =
    info.project.name === 'mobile'
      ? [
          [320, 568],
          [390, 844],
        ]
      : [
          [1470, 797],
          [1280, 580],
          [1440, 700],
        ];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const intro = await page.locator('.city-copy').boundingBox();
    expect(Math.abs(intro!.x + intro!.width / 2 - width / 2)).toBeLessThan(2);
    const skyline = await page.locator('.melbourne').boundingBox();
    const header = await page.locator('.site-header').boundingBox();
    const gap = intro!.y - header!.height;
    expect(gap).toBeGreaterThanOrEqual(20);
    expect(gap).toBeLessThan(height * 0.16);
    expect(skyline!.y).toBeGreaterThan(intro!.y + intro!.height);
    expect(skyline!.height).toBeGreaterThan(height * (width > 760 ? 0.33 : 0.21));
    const row = await page.locator('.city-caption').boundingBox();
    expect(row!.y + row!.height).toBeLessThanOrEqual(height);
    await expect(page.locator('.melbourne')).toHaveCSS('width', width + 'px');
  }
  await expect(page.locator('.wordmark')).toHaveText('as.');
  const colours = () =>
    page.locator('.city-caption a').evaluate((el) => {
      const style = getComputedStyle(el, '::selection');
      return [style.color, style.backgroundColor];
    });
  expect(await colours()).toEqual(['rgb(255, 255, 255)', 'rgb(22, 92, 66)']);
  await page.locator('.theme').click();
  expect(await colours()).toEqual(['rgb(21, 29, 24)', 'rgb(199, 234, 176)']);
});

test('architectural drawings activate on entry and respect motion settings', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await home(page);
  await expect(page.locator('.melbourne > path[pathLength]').first()).toHaveCSS(
    'animation-name',
    'draft-stroke',
  );
  await expect(page.locator('#contact .elevation')).toHaveClass(/awaiting-ink/);
  for (const section of ['work', 'experience', 'lab', 'education', 'about', 'contact']) {
    const illustration = page.locator('#' + section + ' .elevation');
    await illustration.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await expect(illustration).toHaveClass(/inked/);
    await expect(illustration.locator('[pathLength]').last()).toHaveCSS('animation-delay', '1.15s');
    await expect(illustration.locator('[pathLength]').first()).toHaveCSS('animation-duration', '1.65s');
    await expect(illustration.locator('[pathLength]').first()).toHaveCSS(
      'animation-name',
      'draft-stroke',
    );
  }
  const map = page.locator('.room-map');
  await map.scrollIntoViewIfNeeded();
  await expect(map.locator('.fittings path').first()).toHaveCSS('animation-name', 'draft-stroke');
  await expect(page.locator('.site-header')).toHaveClass(/floating/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.room-art .slab').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('#contact .elevation [pathLength]').first()).toHaveCSS(
    'animation-name',
    'none',
  );
});

test('architectural project index supports explicit selection, keyboard and interactive drawings', async ({
  page,
}, info) => {
  await home(page, '#work');
  const choice = (id: string) => page.locator('#title-' + id);
  await expect(page.locator('#work .drawing-choice')).toHaveCount(4);
  await expect(page.locator('#work details')).toHaveCount(0);
  await choice('draw').click();
  await page.locator('#sheet-draw').getByText('Blueprint').click();
  await page.getByRole('button', { name: 'Redraw' }).click();
  if (info.project.name === 'desktop') {
    await choice('camp').hover();
    await page.waitForTimeout(250);
    await expect(page.locator('#sheet-camp')).toBeHidden();
    await expect(page.locator('#sheet-draw')).toBeVisible();
    await choice('draw').press('ArrowUp');
  } else await choice('camp').tap();
  await page.getByRole('button', { name: 'West stairwell' }).click();
  await expect(page.locator('#sheet-camp .plan-tools')).toContainText('Repair needed');
  await choice('hub').click();
  await page.locator('#sheet-hub').getByText('Blueprint').click();
  await page.getByRole('button', { name: 'Next message', exact: false }).click();
  await expect(page.locator('#sheet-hub .plan-tools')).toContainText('Answer');
  if (info.project.name === 'desktop') {
    await choice('auth').hover();
    await page.waitForTimeout(250);
    await expect(page.locator('#sheet-hub .plan-tools')).toBeVisible();
    await expect(page).toHaveURL(/#preview-hub$/);
  }
  await choice('auth').click();
  await page.locator('#sheet-auth').getByRole('button', { name: 'Admin' }).click();
  await expect(page.locator('#sheet-auth .plan-tools')).toContainText('3/3 open');
  await expect(page.locator('.drawing-sheet:visible')).toHaveCount(1);
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
});

test('public résumé, freelance credit and shareable labs', async ({ page }) => {
  await home(page);
  await expect(page.locator('.commission')).toContainText('Al Sraiya Security Service');
  await expect(page.locator('.degree-path li').first()).toContainText('Jun 2027');
  await expect(page.locator('.degree-path li').first()).toContainText('3.5/4');
  await expect(page.locator('a[download][href="/Abhishek-Shrestha.pdf"]')).toHaveCount(2);
  const pdf = await page.request.get('/Abhishek-Shrestha.pdf');
  expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');
  for (const id of ['draw', 'camp', 'movies', 'auth', 'debug']) {
    await page.goto('/lab/' + id + '.html');
    await expect(page.locator('#lab-' + id)).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://abhishek1025.github.io/lab/' + id + '.html',
    );
    expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
  }
});
