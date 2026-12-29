import { expect, test, type Page } from '@playwright/test';

const ready = async (page: Page) => {
  await expect(page.locator('[data-site-nav]').locator('..')).not.toHaveAttribute('ssr');
  await expect(page.locator('astro-island[component-url*="LangToggle"]')).not.toHaveAttribute(
    'ssr',
  );
};
const noOverflow = async (page: Page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
};

test('built site opens the bundled testground and returns to docs', async ({ page }) => {
  await page.goto('/');
  const entry = page.waitForResponse(
    (res) => res.request().isNavigationRequest() && new URL(res.url()).pathname === '/testground/',
  );
  await page.getByRole('link', { name: 'Open Testground' }).click();
  expect((await entry).status()).toBe(200);
  const playground = page.getByTestId('testground-root');
  await expect(playground).toBeVisible();
  await playground.locator('a[href="#switch"]').click();
  for (const framework of ['vue', 'react', 'svelte']) {
    const panel = playground.getByTestId(`framework-panel-${framework}`);
    await expect(panel.getByRole('switch', { name: 'Notifications' })).toBeVisible();
  }
  await playground.getByRole('link', { name: 'Docs', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/getting-started\/?$/);
  await ready(page);
});

test('client navigation keeps preferences, preview and current navigation in sync', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/docs/getting-started');
  await ready(page);
  await page.evaluate(() => {
    (window as any).__navigationMarker = 'same-document';
  });
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.getByRole('button', { name: 'Use glass surfaces' }).click();
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await expect(page.locator('h1:visible')).toHaveText('快速开始');
  await page.locator('.site-header__nav-link[href="/components"]').click();
  await page.waitForURL('**/components');
  await page.locator('.components-sidebar a[href="/components/button"]').click();
  await page.waitForURL('**/components/button');
  await expect(page.locator('html')).toHaveAttribute('theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-anyui-style', 'glass');
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'zh');
  await expect(page.locator('.localized-doc__pane[data-lang="zh"] .preview-frame')).toBeVisible();
  await expect(page.locator('.preview-frame__demo:not([inert]) .a-button').first()).toBeVisible();
  await expect(page.locator('.components-sidebar a[aria-current="page"]')).toHaveText('Button');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('.localized-doc__pane[data-lang="en"] .preview-frame')).toBeVisible();
  await page.locator('.site-header__nav-link[href="/docs/getting-started"]').click();
  await page.waitForURL('**/docs/getting-started');
  await expect(page.locator('h1:visible')).toHaveText('Getting Started');
  expect(await page.evaluate(() => (window as any).__navigationMarker)).toBe('same-document');
  expect(errors).toEqual([]);
});

test('window scrolling restores browser history and overview browsing position', async ({
  page,
}) => {
  await page.goto('/components');
  await ready(page);
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);
  await page.locator('.components-sidebar a[href="/components/button"]').click();
  await page.waitForURL('**/components/button');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await page.waitForURL('**/components');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);
  await page.goForward();
  await page.waitForURL('**/components/button');
  await page.locator('.components-sidebar a[href="/components"]').click();
  await page.waitForURL('**/components');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);
});

test('interrupting a history traversal keeps the saved overview position', async ({ page }) => {
  await page.goto('/components/button');
  await ready(page);
  const overview = page.locator('.components-sidebar a[href="/components"]');
  await overview.click();
  await page.waitForURL('**/components');
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);

  let resume!: () => void;
  const pending = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route('**/components/button', async (route) => {
    await pending;
    await route.continue();
  });
  try {
    await Promise.all([page.waitForRequest('**/components/button'), page.goBack()]);
    // The old view can still move while the address bar shows the new route.
    await page.evaluate(() => window.scrollTo({ top: 40, behavior: 'instant' }));
    await overview.click();
    await page.waitForURL('**/components');
  } finally {
    resume();
  }
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);
});

test('a late page load cannot consume the next overview scroll position', async ({ page }) => {
  await page.goto('/components');
  await ready(page);
  await page.evaluate(() => window.scrollTo({ top: 720, behavior: 'instant' }));
  await page.locator('.components-sidebar a[href="/components/button"]').click();
  await page.waitForURL('**/components/button');
  await expect(page.locator('.components-sidebar a[aria-current="page"]')).toHaveText('Button');
  await page.evaluate(() => {
    // Replay a previous view transition finishing while the next page is loading.
    document.addEventListener(
      'astro:before-preparation',
      () => queueMicrotask(() => document.dispatchEvent(new Event('astro:page-load'))),
      { once: true },
    );
  });
  await page.locator('.components-sidebar a[href="/components"]').click();
  await page.waitForURL('**/components');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(720);
});

test('TOC anchors survive language changes, deep links and back navigation', async ({ page }) => {
  await page.goto('/docs/getting-started#react');
  await ready(page);
  await expect(page.locator('#react')).toBeInViewport();
  await page.locator('.toc a[href="#vue"]').click();
  await expect(page).toHaveURL(/#vue$/);
  await expect(page.locator('#vue')).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/#react$/);
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await expect(page.locator('.toc__title')).toHaveText('本页目录');
  const vueLink = page.locator('.toc a').filter({ hasText: /^Vue$/ });
  const href = await vueLink.getAttribute('href');
  await vueLink.click();
  const target = page.locator(`[id="${decodeURIComponent(href!.slice(1))}"]`);
  await expect(target).toBeVisible();
  await expect(target).toBeInViewport();
});

test('shared heading links target the current language across repeated switches', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('anyui-site-prefs', '{"lang":"zh"}'));
  await page.goto('/docs/getting-started#react');
  await ready(page);
  const target = page.locator('#react');
  await expect(target).toHaveCount(1);
  await expect(target).toBeInViewport();
  for (const name of ['EN', '中文']) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', name === 'EN' ? 'en' : 'zh-CN');
    await expect(target).toHaveCount(1);
    await expect(target).toBeVisible();
    await expect(page.locator('.toc a[href="#react"]')).toHaveText('React');
  }
  await page.goto('/docs/getting-started#react-1');
  await page.reload();
  await ready(page);
  await expect(target).toBeInViewport();
});

test('localized inline links reach a visible heading after click and reload', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('anyui-site-prefs', '{"lang":"zh"}'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/tokens');
  await ready(page);
  await page.locator('.doc-body a[href="#liquid-glass"]:visible').click();
  await expect(page).toHaveURL(/#liquid-glass$/);
  await expect(page.locator('#liquid-glass')).toBeInViewport();
  await page.reload();
  await ready(page);
  await expect(page.locator('#liquid-glass')).toBeInViewport();
});

test('mobile menu updates between sections, traps focus and closes with Escape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/getting-started');
  await ready(page);
  await noOverflow(page);
  const menu = page.getByRole('button', { name: 'Open menu' });
  await menu.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(menu).toBeFocused();
  await page.locator('.site-header__nav-link[href="/components"]').click();
  await page.waitForURL('**/components');
  await menu.click();
  await expect(
    page.getByRole('dialog').getByRole('link', { name: 'Button', exact: true }),
  ).toBeVisible();
  await page.getByRole('dialog').getByRole('link', { name: 'Button', exact: true }).click();
  await page.waitForURL('**/components/button');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('.mobile-toc')).toBeVisible();
  await page.locator('.mobile-toc summary').click();
  await expect(page.locator('.mobile-toc a').first()).toBeVisible();
  await noOverflow(page);
  const widths = await page.evaluate(() => ({
    body: document.querySelector('.doc-body')!.getBoundingClientRect().width,
    article: document.querySelector('.prose')!.getBoundingClientRect().width,
  }));
  expect(widths.body).toBe(widths.article);
});

test('theme and language still work when storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage blocked', 'SecurityError');
    };
    Storage.prototype.getItem = () => {
      throw new DOMException('Storage blocked', 'SecurityError');
    };
  });
  await page.goto('/docs/getting-started');
  await ready(page);
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await page.locator('.docs-menu a[href="/docs/tokens"]').click();
  await page.waitForURL('**/docs/tokens');
  await expect(page.locator('html')).toHaveAttribute('theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'zh');
  await expect(page.getByRole('button', { name: '中文', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('reduced motion and small screens retain readable content and native links', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/docs/getting-started');
  await ready(page);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    'auto',
  );
  await noOverflow(page);
  await page.goto('/components/table');
  await ready(page);
  await noOverflow(page);
  await expect(page.locator('table').first()).toBeVisible();
});

test('code copy controls work after a client navigation and language change', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          (window as any).__copiedCode = text;
        },
      },
    });
  });
  await page.goto('/docs/tokens');
  await ready(page);
  await page.locator('.docs-menu a[href="/docs/getting-started"]').click();
  await page.waitForURL('**/docs/getting-started');
  await page.getByRole('button', { name: '中文', exact: true }).click();
  const copy = page
    .locator('.code-frame:visible')
    .first()
    .getByRole('button', { name: '复制代码' });
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(copy).toHaveText('已复制');
  expect(await page.evaluate(() => (window as any).__copiedCode)).toBe(
    'pnpm add @any-design/anyui',
  );
});

test('header and preview controls activate exactly once per key', async ({ page }) => {
  await page.goto('/components/button');
  await ready(page);
  const theme = page.locator('.site-header__action-button').first();
  const preview = page.locator('.preview-frame__toggle:visible').first();
  await expect(page.locator('.preview-frame__demo:not([inert]) .a-button').first()).toBeVisible();
  await expect(page.locator('.site-header__nav-link [tabindex="0"]')).toHaveCount(0);
  for (const [key, active] of [
    ['Enter', true],
    ['Space', false],
  ] as const) {
    await theme.press(key);
    await expect(page.locator('html')).toHaveAttribute('theme', active ? 'dark' : 'light');
    await preview.press(key);
    await expect(preview).toHaveAttribute('aria-expanded', String(active));
  }
});

test.describe('server-rendered previews', () => {
  test.use({ javaScriptEnabled: false });

  test('keep form labels and toolbar text readable before hydration', async ({ page }) => {
    await page.goto('/components/form-item');
    const frame = page.locator('.preview-frame').first();
    const demo = frame.locator('.preview-frame__demo[inert]').first();
    await expect(frame.locator('.preview-frame__render')).toHaveAttribute('aria-busy', 'true');
    await expect(demo.locator('.a-form-item-inner__label').first()).toBeVisible();
    await expect(demo).toHaveCSS('opacity', '1');
    await expect(frame.locator('.preview-frame__toolbar[inert]')).toHaveCSS('opacity', '1');
  });
});

const saveExample = /\/_astro\/message__AMessage-0\..*\.js$/;

test('message preview loads and runs without importing unrelated controls', async ({ page }) => {
  const unrelated: string[] = [];
  page.on('request', (req) => {
    const path = new URL(req.url()).pathname;
    if (/\/_astro\/(?:AUpload|ASlider|AMasonry|AChat)\..*\.js$/.test(path)) unrelated.push(path);
  });
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(saveExample, async (route) => {
    await gate;
    await route.continue();
  });
  const demo = page.locator('.preview-frame__demo:visible').first();
  const save = demo.getByRole('button', { name: 'Save', exact: true });
  try {
    await Promise.all([
      page.waitForRequest(saveExample),
      page.goto('/components/message', { waitUntil: 'domcontentloaded' }),
    ]);
    await ready(page);
    await expect(demo).toHaveAttribute('inert', '');
    await save.focus();
    await expect(save).not.toBeFocused();
  } finally {
    resume();
  }
  await expect(demo).not.toHaveAttribute('inert');
  await save.click();
  await expect(page.locator('.a-message-container').getByRole('status')).toHaveText('Saved!');
  expect(unrelated).toEqual([]);
});

test('failed preview chunks replace stale controls and keep sibling examples usable', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(saveExample, (route) => route.abort());
  await page.goto('/components/message');
  await ready(page);
  const fallback = page.locator('.preview-frame__fallback:visible');
  await expect(fallback).toContainText('Preview unavailable');
  await expect(page.locator('.preview-frame__demo').first().getByRole('button')).toHaveCount(0);
  await page.getByRole('button', { name: '中文', exact: true }).click();
  await expect(fallback).toContainText('此示例暂无可用预览');
  await page.locator('.preview-frame:visible').getByRole('button', { name: 'Notify' }).click();
  await expect(page.locator('.a-message-container').getByRole('alert')).toHaveText(
    'Storage almost full',
  );
  expect(errors).toEqual([]);
});

test('fixed width examples fit a 320px phone without horizontal panning', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const [slug, selector] of [
    ['card', '.a-card'],
    ['message', '.a-message'],
    ['upload', '.a-upload'],
  ]) {
    await page.goto('/components/' + slug);
    await ready(page);
    const demo = page
      .locator('.preview-frame__demo:visible:not([inert])')
      .filter({ has: page.locator(selector) })
      .first();
    await expect(demo).toBeVisible();
    await expect
      .poll(() => demo.evaluate((el) => el.scrollWidth - el.clientWidth), slug)
      .toBeLessThanOrEqual(1);
  }
});

test('narrow previews fit and overflowing API tables are keyboard scrollable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/components/grid');
  await ready(page);
  await expect(page.locator('.preview-frame__demo .a-grid').first()).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('.preview-frame__demo:visible')
        .evaluateAll((demos) => demos.every((demo) => demo.scrollWidth <= demo.clientWidth + 1)),
    )
    .toBe(true);
  await page.goto('/components/button');
  await ready(page);
  const table = page.locator('.prose table[tabindex="0"]:visible').first();
  await expect(table).toBeVisible();
  await table.press('End');
  await expect.poll(() => table.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  await table.press('Home');
  await expect.poll(() => table.evaluate((node) => node.scrollLeft)).toBe(0);
});
