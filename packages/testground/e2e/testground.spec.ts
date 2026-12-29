import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { expect, test, type Locator, type Page } from '@playwright/test';

type Framework = 'vue' | 'react' | 'svelte';

const frameworks: Framework[] = ['vue', 'react', 'svelte'];
const extensions: Record<Framework, string> = {
  vue: '.vue',
  react: '.tsx',
  svelte: '.svelte',
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const testgroundRoot = path.resolve(__dirname, '..');
const demosRoot = path.join(testgroundRoot, 'src/demos');

const titleOf = (id: string) =>
  id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (char) => char.toUpperCase());

const demoIdsByFramework = Object.fromEntries(
  frameworks.map((framework) => {
    const extension = extensions[framework];
    const ids = readdirSync(path.join(demosRoot, framework))
      .filter((fileName) => fileName.endsWith(extension))
      .map((fileName) => fileName.slice(0, -extension.length))
      .sort();

    return [framework, ids];
  }),
) as Record<Framework, string[]>;

const allDemoIds = [
  ...new Set(frameworks.flatMap((framework) => demoIdsByFramework[framework])),
].sort();

const demoMatrix = allDemoIds.map((id) => ({
  id,
  title: titleOf(id),
  frameworks: frameworks.filter((framework) => demoIdsByFramework[framework].includes(id)),
}));

const componentContracts: Record<string, string[]> = {
  inputNumber: ['.a-input-number input[type="number"]'],
  autocomplete: ['.a-autocomplete input[role="combobox"]'],
  badge: ['.a-badge', '.a-badge__mark'],
  breadcrumb: ['nav.a-breadcrumb', '.a-breadcrumb [aria-current="page"]'],
  skeleton: ['.a-skeleton--line', '.a-skeleton--circle', '.a-skeleton--block'],
  accordion: ['.a-accordion', '.a-accordion-item'],
  alert: ['.a-alert'],
  avatar: ['.a-avatar'],
  button: ['.a-button'],
  card: ['.a-card'],
  chat: ['.a-chat', '.a-virtual-list'],
  checkbox: ['.a-checkbox'],
  clickableText: ['.a-clickable-text'],
  collapse: ['.a-button'],
  confirmModal: ['.a-button'],
  dialog: ['.a-button'],
  drawer: ['.a-button'],
  dropdownMenu: ['.a-button'],
  empty: ['.a-empty'],
  float: ['.a-button'],
  form: ['.a-form', '.a-form-item'],
  gradientText: ['.a-gradient-text'],
  grid: ['.a-grid-col'],
  image: ['.a-image'],
  input: ['.a-input'],
  item: ['.a-item'],
  kbd: ['.a-kbd'],
  layout: ['.a-layout'],
  listMenu: ['.a-list-menu'],
  listView: ['.a-list-view', '.a-list-view-item'],
  loading: ['.a-loading'],
  loadingMask: ['.a-loading-mask-wrapper'],
  masonry: ['.a-masonry'],
  message: ['.a-button'],
  otpInput: ['.a-otp-input'],
  pagination: ['.a-pagination'],
  popper: ['.a-popper__trigger'],
  popup: ['.a-button'],
  popupMenu: ['.a-popper__trigger'],
  progress: ['.a-progress[role="progressbar"]'],
  progressButton: ['.a-progress-button'],
  qrCode: ['.a-qr-code'],
  radio: ['.a-radio'],
  radioButtonGroup: ['.a-radio-button-group', '.a-radio-button'],
  scrollArea: ['.a-scroll-area'],
  select: ['.a-select__wrapper', '.a-select[role="combobox"]'],
  slider: ['.a-slider[role="slider"]'],
  spinner: ['.a-spinner'],
  split: ['.a-split'],
  step: ['.a-step'],
  switch: ['.a-switch[role="switch"]'],
  table: ['.a-table'],
  tabs: ['.a-tabs', '.a-tab[role="tab"]'],
  tag: ['.a-tag'],
  textarea: ['.a-textarea'],
  toast: ['.a-button'],
  tooltip: ['.a-popper__trigger'],
  upload: ['.a-upload'],
  virtualList: ['.a-virtual-list'],
};

const assertNoRuntimeErrors = (page: Page, runtimeErrors: string[]) => {
  expect(runtimeErrors, `runtime errors for ${page.url()}`).toEqual([]);
};

const installRuntimeErrorHooks = (page: Page, runtimeErrors: string[]) => {
  page.on('pageerror', (error) => {
    runtimeErrors.push(`pageerror: ${error.message}`);
  });

  page.on('console', (message) => {
    if (message.type() !== 'error') {
      return;
    }

    runtimeErrors.push(`console.error: ${message.text()}`);
  });
};

const openComponent = async (page: Page, id: string) => {
  await page.goto(`./#${id}`);
  await expect(page.getByTestId('testground-root')).toBeVisible();
  await expect(page.getByTestId('demo-grid')).toHaveAttribute('data-component-id', id);
};

const panelBody = (page: Page, framework: Framework) =>
  page.getByTestId(`framework-panel-body-${framework}`);

const isFrameworkEnabled = async (page: Page, framework: Framework) =>
  (await page.getByTestId(`framework-toggle-${framework}`).getAttribute('data-enabled')) === 'true';

const showOnlyFramework = async (page: Page, targetFramework: Framework) => {
  for (const framework of frameworks) {
    const enabled = await isFrameworkEnabled(page, framework);

    if (framework === targetFramework && !enabled) {
      await page.getByTestId(`framework-toggle-${framework}`).click();
    }

    if (framework !== targetFramework && enabled) {
      await page.getByTestId(`framework-toggle-${framework}`).click();
    }
  }

  await expect(page.getByTestId(`framework-panel-${targetFramework}`)).toBeVisible();

  for (const framework of frameworks) {
    if (framework !== targetFramework) {
      await expect(page.getByTestId(`framework-panel-${framework}`)).toHaveCount(0);
    }
  }
};

const openFrameworkComponent = async (page: Page, id: string, framework: Framework) => {
  await openComponent(page, id);
  await showOnlyFramework(page, framework);

  const body = panelBody(page, framework);
  await expect(body).toBeVisible();
  return body;
};

test('virtual list measures dynamic rows, clears and unmounts safely', async ({ page }) => {
  const runtimeErrors: string[] = [];
  installRuntimeErrorHooks(page, runtimeErrors);
  page.on('console', (message) => {
    if (message.type() === 'warning' && message.text().includes('inject()')) runtimeErrors.push(message.text());
  });
  const body = await openFrameworkComponent(page, 'virtualList', 'vue');
  const list = body.locator('.a-virtual-list');
  const rows = list.locator('.a-virtual-list__item');
  await expect(rows.first()).toBeVisible();
  await expect.poll(() => rows.count()).toBeGreaterThan(10);
  expect(await rows.count()).toBeLessThan(100);
  const inner = list.locator('.a-virtual-list__inner');
  const expectedHeight = await inner.evaluate((node) => (node as HTMLElement).offsetHeight + 120);
  await body.getByRole('button', { name: 'Resize first row', exact: true }).click();
  await expect.poll(() => inner.evaluate((node) => (node as HTMLElement).offsetHeight)).toBe(expectedHeight);
  await list.evaluate((node) => { node.scrollTop = 40000; });
  await expect.poll(() => rows.first().getAttribute('data-index')).not.toBe('0');
  expect(await rows.count()).toBeLessThan(100);

  await list.evaluate((node) => { node.scrollTop = 0; });
  await body.getByRole('button', { name: 'Reverse list', exact: true }).click();
  await expect(rows.first()).toHaveAttribute('data-id', '9999');
  await body.getByRole('button', { name: 'Clear list', exact: true }).click();
  await expect(rows).toHaveCount(0);
  await expect(inner).toHaveCSS('height', '0px');
  await body.getByRole('button', { name: 'Reset list', exact: true }).click();
  await expect(rows.first()).toBeVisible();
  await list.evaluate((node) => { node.scrollTop = 80000; });
  await page.locator('[data-testid="component-nav-item"][data-component-id="button"]').click();
  await expect(page.getByTestId('demo-grid')).toHaveAttribute('data-component-id', 'button');
  await expect(body.getByRole('button', { name: 'Count clicks', exact: true })).toBeVisible();
  assertNoRuntimeErrors(page, runtimeErrors);
});

test('overestimated virtual rows retain offsets and reach the end after appending', async ({ page }) => {
  const body = await openFrameworkComponent(page, 'virtualList', 'vue');
  await body.getByRole('button', { name: 'Compact rows' }).click();
  const list = body.locator('.a-virtual-list');
  const second = list.locator('[data-index="1"] [data-offset]');
  await expect(second).toHaveAttribute('data-offset', '20');
  await body.getByRole('button', { name: 'Resize first row' }).click();
  await expect(second).toHaveAttribute('data-offset', '140');
  await body.getByRole('button', { name: 'Append 400 rows' }).click();
  await expect(body.getByText('500 Items')).toBeVisible();
  await body.getByRole('button', { name: 'Jump to end' }).click();
  await expect(list.locator('[data-index="499"]')).toBeVisible();
  await expect.poll(() => list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(2);
  expect(await list.locator('.a-virtual-list__item').count()).toBeLessThan(150);
});

for (const framework of ['react', 'svelte'] as const) {
  test(`virtual list reaches both ends in ${framework}`, async ({ page }) => {
    const body = await openFrameworkComponent(page, 'virtualList', framework);
    const list = body.locator('.a-virtual-list');
    const rows = list.locator('.a-virtual-list__item');
    await expect(rows.first()).toHaveAttribute('data-index', '0');
    await list.evaluate((node) => { node.scrollTop = node.scrollHeight; });
    await expect(rows.last()).toHaveAttribute('data-index', '999');
    expect(await rows.count()).toBeLessThan(100);
    await list.evaluate((node) => { node.scrollTop = 0; });
    await expect(rows.first()).toHaveAttribute('data-index', '0');
  });
}

const buttonWithText = (root: Locator, text: string) =>
  root.locator('.a-button').filter({ hasText: text }).first();

const checkedState = (locator: Locator) =>
  locator.evaluate(
    (element) =>
      element.classList.contains('a-checkbox--checked') ||
      element.classList.contains('a-radio--checked') ||
      element.classList.contains('a-radio-button--selected') ||
      element.classList.contains('a-switch--checked') ||
      element.getAttribute('aria-checked') === 'true',
  );

test.describe('AnyUI testground e2e', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        if (!sessionStorage.getItem('anyui-testground-prefs-reset')) {
          localStorage.removeItem('anyui-testground-prefs');
          sessionStorage.setItem('anyui-testground-prefs-reset', 'true');
        }
      } catch {
        // Ignore storage access errors from non-app documents.
      }
    });
  });

  test('component contract registry covers every demo id', () => {
    expect(Object.keys(componentContracts).sort()).toEqual(allDemoIds);
  });

  test('glass labels remain readable on light and dark backdrops', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openComponent(page, 'button');
    await page.getByTestId('glass-toggle').click();
    const panel = page.getByTestId('framework-panel-vue');
    await expect(panel.locator('.a-button--disabled').first()).toBeVisible();
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await page.getByTestId('theme-toggle').click();
      await expect(page.locator('html')).toHaveAttribute('theme', theme);
      const ratios = await panel.evaluate((node) => {
        // Canvas resolves computed color-mix() values and composites the translucent
        // surface over a uniform backdrop, where a blur cannot improve contrast.
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        const luminance = () => {
          const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (value) => {
            const c = value / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const measure = (label: Element, background: Element, backdrop: string) => {
          for (const fill of [backdrop, getComputedStyle(background).backgroundColor]) {
            ctx.fillStyle = fill;
            ctx.fillRect(0, 0, 1, 1);
          }
          const surface = luminance();
          ctx.fillStyle = getComputedStyle(label).color;
          ctx.fillRect(0, 0, 1, 1);
          const text = luminance();
          return (Math.max(surface, text) + 0.05) / (Math.min(surface, text) + 0.05);
        };
        const caption = node.querySelector('.demo-block__label')!;
        const header = node.querySelector('.tg-panel__header')!;
        const disabled = node.querySelector('.a-button--disabled')!;
        return ['#000', '#fff'].flatMap((bg) => [
          measure(caption, node, bg), measure(header, node, bg), measure(disabled, disabled, bg),
        ]);
      });
      expect(Math.min(...ratios), theme).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('glass switches reflect direction and stay sharp without their own blur', async ({ page, browserName }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openComponent(page, 'switch');
    const panel = page.getByTestId('framework-panel-vue');
    const control = panel.getByRole('switch', { name: 'Notifications' });
    const lens = () => control.evaluate((node) => {
      const track = getComputedStyle(node);
      const thumb = getComputedStyle(node, '::after');
      return {
        x: new DOMMatrix(thumb.transform).m41,
        duration: parseFloat(thumb.transitionDuration),
        reflection: thumb.backgroundImage !== 'none',
        blur: [track, thumb].some((style) => style.backdropFilter && style.backdropFilter !== 'none'),
      };
    });
    await expect(control).toBeVisible();
    expect(await lens()).toEqual({ x: 18, duration: 0, reflection: false, blur: false });
    await panel.evaluate((node) => node.classList.add('a-glass'));
    expect(await lens()).toEqual({ x: 18, duration: 0, reflection: true, blur: false });
    await expect(page.getByTestId('framework-panel-react')).toHaveCSS('backdrop-filter', 'none');
    await panel.evaluate((node) => node.setAttribute('dir', 'rtl'));
    expect((await lens()).x).toBe(-18);
    await control.evaluate((node) => node.setAttribute('dir', 'ltr'));
    expect((await lens()).x).toBe(18);
    await control.evaluate((node) => node.removeAttribute('dir'));
    await control.click();
    expect((await lens()).x).toBe(0);
    await panel.evaluate((node) => node.classList.remove('a-glass'));
    await page.getByTestId('theme-toggle').click();
    await page.getByTestId('glass-toggle').click();
    await expect(panel).toHaveCSS('backdrop-filter', /blur/);
    expect(await lens()).toEqual({ x: 0, duration: 0, reflection: true, blur: false });
    await page.emulateMedia({ contrast: 'more' });
    // Firefox's emulated contrast updates matchMedia before existing style sheets.
    if (browserName === 'firefox') await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-anyui-style', 'glass');
    await expect(panel).toHaveCSS('backdrop-filter', 'none');
    expect((await lens()).reflection).toBe(false);
  });

  test('failed demo imports show a recovery action and reload cleanly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const modules = /\/(?:src\/demos\/(?:vue|react|svelte)\/input\.(?:vue|svelte|tsx)|assets\/input-[\w-]+\.js)(?:\?.*)?$/;
    await page.route(modules, (route) => route.abort('internetdisconnected'));
    await openComponent(page, 'input');
    for (const framework of frameworks) {
      await expect(panelBody(page, framework).getByRole('alert')).toContainText('could not load');
    }
    await page.unroute(modules);
    await panelBody(page, 'vue').getByRole('button', { name: 'Reload page' }).click();
    for (const framework of frameworks) {
      await expect(panelBody(page, framework).locator('.a-input').first()).toBeVisible();
    }
    await expect(page.getByRole('alert')).toHaveCount(0);
    assertNoRuntimeErrors(page, errors);
  });

  test('shell selects components and persists local view toggles', async ({ page }) => {
    const runtimeErrors: string[] = [];
    installRuntimeErrorHooks(page, runtimeErrors);

    await page.goto('./#button');

    await expect(page.getByTestId('testground-root')).toBeVisible();
    await expect(page.getByTestId('demo-grid')).toHaveAttribute('data-component-id', 'button');
    await expect(page.getByTestId('selected-title')).toHaveText('Button');
    await expect(
      page.locator('[data-testid="component-nav-item"][data-component-id="button"]'),
    ).toHaveClass(/tg-sidebar__item--active/);

    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('theme', 'dark');
    await expect(page.getByTestId('theme-toggle')).toHaveAttribute('data-enabled', 'true');

    await page.getByTestId('glass-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-anyui-style', 'glass');
    await expect(page.getByTestId('glass-toggle')).toHaveAttribute('data-enabled', 'true');

    await page.getByTestId('framework-toggle-react').click();
    await expect(page.getByTestId('framework-toggle-react')).toHaveAttribute(
      'data-enabled',
      'false',
    );
    await expect(page.getByTestId('framework-panel-react')).toHaveCount(0);
    await expect(page.getByTestId('framework-panel-vue')).toBeVisible();
    await expect(page.getByTestId('framework-panel-svelte')).toBeVisible();

    await page.locator('[data-testid="component-nav-item"][data-component-id="input"]').click();
    await expect(page).toHaveURL(/#input$/);
    await expect(page.getByTestId('demo-grid')).toHaveAttribute('data-component-id', 'input');
    await expect(page.getByTestId('selected-title')).toHaveText('Input');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-anyui-style', 'glass');
    await expect(page.getByTestId('framework-toggle-react')).toHaveAttribute(
      'data-enabled',
      'false',
    );

    assertNoRuntimeErrors(page, runtimeErrors);
  });

  test('narrow layout supports keyboard toggles and history with storage blocked', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 375, height: 740 });
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => { throw new DOMException('Storage unavailable', 'QuotaExceededError'); };
    });
    await openComponent(page, 'button');
    const picker = page.getByRole('combobox', { name: 'Select component' });
    await picker.selectOption('virtualList');
    await expect(page.getByTestId('selected-title')).toHaveText('Virtual List');
    await page.goBack();
    await expect(picker).toHaveValue('button');
    const theme = page.getByTestId('theme-toggle');
    await theme.focus();
    await page.keyboard.press('Space');
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    const panel = await page.getByTestId('framework-panel-vue').boundingBox();
    expect(panel!.width).toBeGreaterThan(300);
    expect(panel!.x + panel!.width).toBeLessThanOrEqual(375);
    expect(errors).toEqual([]);
  });

  for (const entry of demoMatrix) {
    test(`${entry.id} renders expected framework demos`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      await page.goto(`./#${entry.id}`);

      await expect(page.getByTestId('testground-root')).toBeVisible();
      await expect(page.getByTestId('selected-title')).toHaveText(entry.title);
      await expect(page.getByTestId('demo-grid')).toHaveAttribute('data-component-id', entry.id);
      await expect(page.getByText('No Vue demo for this component yet')).toHaveCount(0);
      await expect(page.getByText('No React demo for this component yet')).toHaveCount(0);
      await expect(page.getByText('No Svelte demo for this component yet')).toHaveCount(0);

      for (const framework of frameworks) {
        const panel = page.getByTestId(`framework-panel-${framework}`);

        if (!entry.frameworks.includes(framework)) {
          await expect(panel).toHaveCount(0);
          continue;
        }

        await test.step(`${entry.id} ${framework} demo is mounted`, async () => {
          await expect(panel).toBeVisible();
          await expect(panel).toHaveAttribute('data-framework', framework);
          await expect(panel).toHaveAttribute('data-component-id', entry.id);

          const body = page.getByTestId(`framework-panel-body-${framework}`);
          await expect(body).toBeVisible();
          await expect(body.locator(':scope .demo-block, :scope .demo-row').first()).toBeVisible();
          await expect(body.locator(':scope *')).not.toHaveCount(0);

          for (const selector of componentContracts[entry.id]) {
            await expect(
              body.locator(selector).first(),
              `${entry.id} ${framework} ${selector}`,
            ).toBeVisible();
          }
        });
      }

      assertNoRuntimeErrors(page, runtimeErrors);
    });
  }

  for (const framework of frameworks) {
    test(`form labels, composition, validation and reset work in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'form', framework);
      const form = body.locator('.a-form').first();
      const name = form.getByRole('textbox', { name: 'Name', exact: true });
      const email = form.getByRole('textbox', { name: 'Email', exact: true });
      await form.getByText('Name', { exact: true }).click();
      await expect(name).toBeFocused();
      await expect(name).toHaveAttribute('name', 'name');
      await expect(name).toHaveAttribute('autocomplete', 'name');
      const caption = form.locator('label').filter({ hasText: 'Name' });
      await expect(caption).toHaveAttribute('for', (await name.getAttribute('id'))!);
      await expect(email).toHaveAttribute('id', framework + '-example-email');
      await name.evaluate((input) => {
        const enter = new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
        input.dispatchEvent(enter);
      });
      await expect(form.getByRole('alert')).toHaveCount(0);
      await name.press('Enter');
      await expect(form.getByRole('alert')).toHaveCount(2);
      await expect(name).toHaveAccessibleDescription('Please input name');
      await expect(email).toHaveAccessibleDescription('Please input email');
      await name.fill('Ada');
      await form.getByRole('button', { name: 'Submit' }).click();
      await expect(form.getByRole('alert')).toHaveCount(1);
      await expect(name).not.toHaveAttribute('aria-invalid', 'true');
      await expect(email).toHaveAttribute('aria-invalid', 'true');
      await form.getByText('Email', { exact: true }).click();
      await expect(email).toBeFocused();
      await email.fill('ada@example.test');
      await email.press('Tab');
      await expect(form.getByRole('alert')).toHaveCount(0);
      await form.getByRole('button', { name: 'Clear' }).click();
      await expect(name).toHaveValue('');
      await expect(email).toHaveValue('');
      await expect(form.getByRole('alert')).toHaveCount(0);
    });

    test(`input number commits drafts, respects bounds and clears in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'inputNumber', framework);
      const input = body.getByRole('spinbutton', { name: /Quantity \(/ });
      const output = body.locator('output');
      await input.press('ArrowUp');
      await expect(output).toHaveText('Quantity: 0.3');
      await body.getByRole('button', { name: 'Decrease', exact: true }).first().click();
      await expect(output).toHaveText('Quantity: 0.2');
      await input.fill('4.22');
      await expect(output).toHaveText('Quantity: 0.2');
      await input.press('Enter');
      await expect(input).toHaveValue('2');
      await expect(body.getByRole('button', { name: 'Increase' }).first()).toBeDisabled();
      await input.fill('0.125');
      await input.press('Tab');
      await expect(output).toHaveText('Quantity: 0.125');
      await input.press('ArrowDown');
      await expect(input).toHaveValue('0.025');
      await input.fill('');
      await input.press('-');
      await input.press('Enter');
      await expect(input).toHaveValue('0.025');
      await input.fill('-8');
      await input.press('Tab');
      await expect(output).toHaveText('Quantity: 0');
      await input.fill('');
      await input.press('Enter');
      await expect(output).toHaveText('Quantity: empty');
      await expect(body.getByText('Enter a quantity')).toBeVisible();
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(input).toHaveAccessibleDescription('Enter a quantity');
      await input.press('ArrowUp');
      await expect(body.getByText('Enter a quantity')).toBeHidden();
      await expect(output).toHaveText('Quantity: 0.1');
      await body.getByRole('button', { name: 'Clear quantity' }).click();
      await expect(input).toHaveValue('');
      await expect(output).toHaveText('Quantity: empty');
      await expect(body.getByRole('spinbutton', { name: 'Disabled quantity' })).toBeDisabled();
      const readonly = body.getByRole('spinbutton', { name: 'Read-only quantity' });
      await readonly.press('ArrowUp');
      await expect(readonly).toHaveValue('8');
    });

    test(`autocomplete supports free text, pointer and keyboard in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'autocomplete', framework);
      const input = body.getByRole('combobox', { name: 'City', exact: true });
      await input.fill('be');
      await expect(body.getByRole('option')).toHaveText(['Beijing', 'Berlin']);
      await input.press('ArrowDown');
      await input.press('ArrowDown');
      await expect(input).toBeFocused();
      const selected = body.getByRole('option', { selected: true });
      await expect(selected).toHaveText('Berlin');
      await expect(input).toHaveAttribute('aria-activedescendant', (await selected.getAttribute('id'))!);
      await input.press('Enter');
      await expect(input).toHaveValue('Berlin');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await input.fill('Custom city');
      await expect(body.getByText('No suggestions')).toBeVisible();
      await input.press('Escape');
      await expect(input).toHaveValue('Custom city');
      await input.fill('si');
      await body.getByRole('option', { name: 'Singapore' }).click();
      await expect(input).toBeFocused();
      await expect(body.locator('output')).toHaveText('City: Singapore');
      await body.getByRole('button', { name: 'Clear city' }).click();
      await expect(input).toHaveValue('');
      await input.focus();
      await input.press('ArrowUp');
      await expect(body.getByRole('option', { selected: true })).toHaveText('北京');
      await input.press('Tab');
      await expect(input).not.toBeFocused();
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(body.getByText('Enter a city')).toBeVisible();
      await input.fill('Other city');
      await input.press('Tab');
      await expect(body.getByText('Enter a city')).toBeHidden();
    });

    test(`autocomplete handles IME, late results and errors in ${framework}`, async ({ page }) => {
      // A deliberately uncooperative provider finishes even after its signal is aborted.
      await page.addInitScript(() => {
        type Pending = { signal?: AbortSignal | null; finish: (rows: string[], status?: number) => void };
        const requests: Pending[] = [];
        Object.assign(window, { cityRequests: requests });
        const fetch = window.fetch.bind(window);
        window.fetch = (url, init) => String(url).endsWith('/cities.json')
          ? new Promise<Response>(resolve => requests.push({ signal: init?.signal, finish: (rows, status = 200) => resolve(new Response(JSON.stringify(rows), { status })) }))
          : fetch(url, init);
      });
      const requests = () => page.evaluate(() => (window as any).cityRequests.length as number);
      const finish = (i: number, rows: string[], status = 200) => page.evaluate(([index, values, code]) => {
        (window as any).cityRequests[index as number].finish(values, code);
      }, [i, rows, status]);
      const body = await openFrameworkComponent(page, 'autocomplete', framework);
      const input = body.getByRole('combobox', { name: 'Search the city directory' });
      await input.focus();
      await input.dispatchEvent('compositionstart', { data: '' });
      // Firefox's fill() starts and commits a separate native composition.
      // Keep this interim input inside the composition we started above.
      await input.evaluate((element: HTMLInputElement) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(element, '北');
        element.dispatchEvent(new InputEvent('input', {
          bubbles: true, data: '北', inputType: 'insertCompositionText', isComposing: true,
        }));
      });
      await input.press('Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveAttribute('aria-expanded', 'false');
      expect(await requests()).toBe(0);
      await input.dispatchEvent('compositionend', { data: '北' });
      await expect.poll(requests).toBe(1);
      await expect(body.getByText('Loading…')).toBeVisible();
      await input.fill('ber');
      await expect.poll(requests).toBe(2);
      expect(await page.evaluate(() => (window as any).cityRequests[0].signal.aborted)).toBe(true);
      await finish(1, ['Berlin']);
      await expect(body.getByRole('option')).toHaveText(['Berlin']);
      await finish(0, ['北京']);
      await expect(body.getByRole('option')).toHaveText(['Berlin']);
      await input.fill('error');
      await expect.poll(requests).toBe(3);
      await finish(2, [], 503);
      await expect(body.getByText('Unable to load suggestions')).toBeVisible();
      await input.fill('x');
      await expect.poll(requests).toBe(4);
      await input.press('Escape');
      await finish(3, ['x']);
      await expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    test(`tables preserve row semantics and keyboard navigation in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'table', framework);
      const table = body.locator('.a-table').first();
      const rows = table.locator('tbody').getByRole('row');
      await expect(rows.first()).toHaveAttribute('tabindex', '0');
      await rows.first().press('Enter');
      await expect(body.getByText('Clicked row: Mochi')).toBeVisible();
      await rows.nth(1).press('Space');
      await expect(body.getByText('Clicked row: Taro')).toBeVisible();
      await expect(body.locator('.a-table').nth(1).locator('tr[tabindex]')).toHaveCount(0);
      await table.evaluate((el) => { el.style.width = '180px'; });
      await expect(table).toHaveAttribute('tabindex', '0');
      await table.press('End');
      await expect.poll(() => table.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
      await table.press('Home');
      await expect.poll(() => table.evaluate((node) => node.scrollLeft)).toBe(0);
    });

    test(`grid gaps fit narrow containers in ${framework}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 740 });
      const body = await openFrameworkComponent(page, 'grid', framework);
      const rows = body.locator('.a-grid, .a-grid-row');
      await expect(rows).toHaveCount(2);
      await expect.poll(() => rows.evaluateAll((grids) => grids.every(
        (grid) => grid.clientWidth > 0 && grid.scrollWidth <= grid.clientWidth + 1,
      ))).toBe(true);
    });

    test(`switch toggles checked state in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'switch', framework);
      const control = body.getByRole('switch', { name: 'Notifications' });
      const digest = body.getByRole('switch', { name: 'Weekly digest' });
      const managed = body.getByRole('switch', { name: 'Cloud backup' });

      await expect(control).toBeChecked();
      await expect(digest).not.toBeChecked();
      await control.click();
      await expect(control).not.toBeChecked();
      await control.press('Space');
      await expect(control).toBeChecked();
      await control.press('Enter');
      await expect(control).not.toBeChecked();
      await page.keyboard.press('Tab');
      await expect(digest).toBeFocused();
      await page.keyboard.down('Space');
      await page.keyboard.down('Space');
      await page.keyboard.up('Space');
      await expect(digest).toBeChecked();
      await expect(managed).toBeDisabled();
      await expect(managed).toHaveAttribute('tabindex', '-1');
      await managed.click({ force: true });
      await managed.dispatchEvent('keydown', { key: 'Enter' });
      await expect(managed).toBeChecked();
      await expect(body.getByRole('switch', { name: 'Usage reports' })).not.toBeChecked();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`checkbox toggles checked state in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'checkbox', framework);
      const checkbox = body.locator('.a-checkbox').first();
      const initial = await checkedState(checkbox);

      await checkbox.click();

      await expect.poll(() => checkedState(checkbox)).toBe(!initial);
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`solid progress buttons clip a single accessible label at the fill edge in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'progressButton', framework);
      const solid = body.getByRole('button', { name: 'Solid success', exact: true });
      await expect(solid).toHaveClass(/a-progress-button--solid/);
      await expect(solid).toHaveCSS('background-size', '55% 100%');
      await expect(solid.locator('.a-progress-button__inner-fill')).toHaveAttribute('aria-hidden', 'true');
      await expect(solid.locator('.a-progress-button__inner-fill')).toHaveCSS('clip-path', /45%/);
      await expect(body.locator('.a-progress-button--outline .a-progress-button__inner-fill')).toHaveCount(0);
    });

    test(`chat follows new messages through virtual row measurement in ${framework}`, async ({ page }) => {
      // Chromium reports resize loops as window errors, not page exceptions.
      await page.addInitScript(() => {
        window.addEventListener('error', (event) => {
          if (event.message.includes('ResizeObserver loop')) {
            document.documentElement.dataset.resizeError = event.message;
          }
        });
      });
      const body = await openFrameworkComponent(page, 'chat', framework);
      const list = body.getByRole('group', { name: 'Chat messages' });
      const rows = list.locator('.a-virtual-list__item');
      const add = body.getByRole('button', { name: 'Add Message' });
      const gap = () => list.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop);
      await expect(rows.last()).toHaveAttribute('data-index', /[0-9]+/);
      const previous = Number(await rows.last().getAttribute('data-index'));
      await add.evaluate((button) => {
        for (let index = 0; index < 80; index++) (button as HTMLElement).click();
      });
      await expect(rows.last()).toHaveAttribute('data-index', String(previous + 80));
      await expect.poll(gap).toBeLessThan(2);
      await expect(rows.last()).toBeInViewport();
      expect(await rows.count()).toBeLessThan(45);
      await list.focus();
      await list.evaluate((node) => { node.scrollTop = 0; });
      await expect(rows.first()).toHaveAttribute('data-index', '0');
      await expect(rows.first()).toBeInViewport();
      await add.click();
      await expect(rows.last()).toHaveAttribute('data-index', String(previous + 81));
      await expect.poll(gap).toBeLessThan(2);
      await expect(rows.last()).toBeInViewport();
      await expect(page.locator('html')).not.toHaveAttribute('data-resize-error', /.+/);
    });

    test(`plain cards use a non-link container in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'card', framework);
      await expect(body.locator('div.a-card')).toHaveCount(5);
      await expect(body.locator('a.a-card')).toHaveCount(0);
    });

    test(`accordion opens another item in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'accordion', framework);
      const item = body
        .locator('.a-accordion-item')
        .filter({ hasText: 'Is it themeable?' })
        .first();

      await item.locator('.a-accordion-item__header').click();

      await expect(item).toHaveClass(/a-accordion-item--expanded/);
      await expect(item.getByText(/token-based theme/)).toBeVisible();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`implicit accordion items toggle independently in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'accordion', framework);
      const group = body.locator('.a-accordion').nth(1);
      const headers = group.locator('.a-accordion-item__header');
      const panels = group.locator('.a-collapse');
      await expect(headers.nth(0)).toHaveAttribute('aria-expanded', 'true');
      await expect(headers.nth(1)).toHaveAttribute('aria-expanded', 'false');
      await expect(panels.nth(1)).toHaveAttribute('inert', '');
      await headers.nth(1).press('Enter');
      await expect(group.locator('[aria-expanded=true]')).toHaveCount(2);
      await headers.nth(0).press('Space');
      await expect(headers.nth(0)).toHaveAttribute('aria-expanded', 'false');
      await expect(headers.nth(1)).toHaveAttribute('aria-expanded', 'true');
      await expect(panels.nth(0)).toHaveAttribute('inert', '');
      await expect(panels.nth(1)).not.toHaveAttribute('inert');
      await expect(panels.nth(1)).toBeVisible();
      await expect(headers.nth(2)).toHaveAttribute('aria-expanded', 'false');
    });

    test(`button keyboard activation and blocked states in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);
      const body = await openFrameworkComponent(page, 'button', framework);
      const button = body.getByRole('button', { name: 'Count clicks', exact: true });
      await button.focus();
      await expect(button).toBeFocused();
      await button.press('Enter');
      await expect(body.getByText('Clicks: 1', { exact: true })).toBeVisible();
      await button.dispatchEvent('keydown', { key: 'Enter', repeat: true });
      await expect(body.getByText('Clicks: 1', { exact: true })).toBeVisible();
      const scrollTop = await page.evaluate(() => document.scrollingElement?.scrollTop);
      await page.keyboard.down('Space');
      await expect(body.getByText('Clicks: 1', { exact: true })).toBeVisible();
      await page.keyboard.up('Space');
      await expect(body.getByText('Clicks: 2', { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.scrollingElement?.scrollTop)).toBe(scrollTop);
      await expect(button).toHaveCSS('outline-style', 'none');
      expect(await button.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe('none');

      for (const label of ['Disabled counter', 'Loading counter']) {
        const blocked = buttonWithText(body, label);
        await expect(blocked).toHaveAttribute('tabindex', '-1');
        await expect(blocked).toHaveAttribute('aria-disabled', 'true');
        await blocked.dispatchEvent('click');
        await blocked.dispatchEvent('keydown', { key: 'Enter' });
        await blocked.dispatchEvent('keyup', { key: ' ' });
      }
      await expect(buttonWithText(body, 'Loading counter')).toHaveAttribute('aria-busy', 'true');
      await expect(body.getByText('Clicks: 2', { exact: true })).toBeVisible();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`implicit tabs preserve state and skip disabled tabs in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);
      const body = await openFrameworkComponent(page, 'tabs', framework);
      const tabs = body.locator('.implicit-tabs');
      const first = tabs.getByRole('tab', { name: 'First', exact: true });
      const second = tabs.getByRole('tab', { name: 'Second', exact: true });
      await expect(first).toHaveAttribute('aria-selected', 'true');
      await expect(tabs.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
      await expect(tabs.getByPlaceholder('Mounted on first visit')).toHaveCount(0);
      await tabs.getByPlaceholder('Your note stays here').fill('Keep my note');
      await first.focus();
      await first.press('ArrowRight');
      await expect(second).toBeFocused();
      await expect(second).toHaveAttribute('aria-selected', 'true');
      await expect(body.getByText('Last selected index: 2')).toBeVisible();
      await expect(tabs.getByPlaceholder('Your note stays here')).toBeHidden();
      const panel = tabs.getByRole('tabpanel');
      await expect(panel).toHaveText('Second implicit panel');
      await tabs.getByPlaceholder('Mounted on first visit').fill('Lazy note');
      await expect(panel).toHaveCSS('opacity', '1');
      await expect(panel).toHaveAttribute('id', (await second.getAttribute('aria-controls'))!);
      await expect(panel).toHaveAttribute('aria-labelledby', (await second.getAttribute('id'))!);
      expect(await panel.evaluate((node) => node.closest('[role="tablist"]') === null)).toBe(true);
      const barBox = await tabs.getByRole('tablist').boundingBox();
      const panelBox = await panel.boundingBox();
      expect(panelBox!.y).toBeGreaterThanOrEqual(barBox!.y + barBox!.height);

      await second.press('ArrowRight');
      await expect(first).toBeFocused();
      await expect(tabs.getByPlaceholder('Your note stays here')).toHaveValue('Keep my note');
      await first.press('End');
      await expect(second).toBeFocused();
      await expect(tabs.getByPlaceholder('Mounted on first visit')).toHaveValue('Lazy note');
      await second.press('Home');
      await expect(first).toBeFocused();
      await first.press('ArrowLeft');
      await expect(second).toBeFocused();
      await expect(tabs.getByRole('tab', { name: 'Unavailable', exact: true })).toHaveAttribute('aria-selected', 'false');
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`tabs activate matching panel in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      const body = await openFrameworkComponent(page, 'tabs', framework);
      const activeCard = body.locator('.a-tabs--card [role="tab"][aria-selected="true"]').first();
      const label = activeCard.locator('.a-tab__label');
      const selectedColor = await label.evaluate((node) => getComputedStyle(node).color);
      await activeCard.hover();
      await expect(label).toHaveCSS('color', selectedColor);

      const settingsTab = body.getByRole('tab', { name: 'Settings' }).first();

      await settingsTab.click();

      await expect(settingsTab).toHaveAttribute('aria-selected', 'true');
      // The selected label must still have a shape cue when colors are hard to distinguish.
      const indicator = await settingsTab.evaluate((node) => getComputedStyle(node, '::after').content);
      expect(indicator).not.toBe('none');
      await expect(body.getByText(/Settings content/)).toBeVisible();
      await expect(body.getByText(/Settings content/).locator('..')).toHaveCSS('opacity', '1');
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`select picks a single option in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'select', framework);
      const select = body.locator('.a-select').first();

      await expect(select).toHaveAttribute('aria-expanded', 'false');
      await select.click();
      await expect(select).toHaveAttribute('aria-expanded', 'true');

      await page.getByRole('option', { name: 'Item 2' }).first().click();

      await expect(select).toHaveAttribute('aria-expanded', 'false');
      await expect(body.getByText('Selected: 2')).toBeVisible();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`select keeps focus, supports keyboard and dismisses without shifting layout in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'select', framework);
      const single = body.getByRole('combobox', { name: 'Select an item' });
      const multi = body.getByRole('combobox', { name: 'Select items' });
      const nextY = (await multi.boundingBox())!.y;
      await single.press('ArrowDown');
      const list = page.getByRole('listbox');
      await expect(list).toBeVisible();
      await expect(single).toBeFocused();
      expect((await multi.boundingBox())!.y).toBeCloseTo(nextY, 0);
      await single.press('End');
      const last = list.getByRole('option').last();
      await expect(last).toBeInViewport();
      await expect(single).toHaveAttribute('aria-controls', (await list.getAttribute('id'))!);
      await expect(single).toHaveAttribute('aria-activedescendant', (await last.getAttribute('id'))!);
      await single.press('Escape');
      await expect(list).toHaveCount(0);
      await expect(single).toHaveValue('');
      await single.press('Home');
      await single.press('ArrowDown');
      await single.press('Enter');
      await expect(single).toHaveValue('Item 1');
      await expect(single).toBeFocused();
      await single.press('Tab');
      await expect(multi).toBeFocused();
      await multi.press('Space');
      await multi.press('Enter');
      await multi.press('ArrowDown');
      await multi.press('Space');
      await expect(body.locator('.a-select__tag')).toHaveCount(2);
      await expect(list).toBeVisible();
      await multi.press('Backspace');
      await expect(body.locator('.a-select__tag')).toHaveText('Item 0');
      await multi.press('Tab');
      await expect(list).toHaveCount(0);
      await multi.click();
      await page.getByTestId('selected-title').click();
      await expect(list).toHaveCount(0);
      await body.getByRole('combobox', { name: 'Disabled' }).click({ force: true });
      await expect(list).toHaveCount(0);
    });

    test(`input and select use the documented size scale in ${framework}`, async ({ page }) => {
      for (const id of ['input', 'select']) {
        const body = await openFrameworkComponent(page, id, framework);
        for (const [name, height, radius] of [['Small', 32, 10], ['Large', 48, 18]] as const) {
          const field = body.getByPlaceholder(name, { exact: true });
          await expect(field).toHaveCSS('height', height + 'px');
          await expect(field).toHaveCSS('border-radius', radius + 'px');
        }
      }
    });

    test(`badge updates its visible and accessible counts in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'badge', framework);
      const badge = body.locator('.a-badge').first();
      await expect(badge.locator('[aria-hidden="true"]')).toHaveText('99+');
      await expect(badge.locator('.a-badge__description')).toHaveText('100');
      await badge.getByRole('button', { name: 'Read one' }).click();
      await expect(badge.locator('.a-badge__description')).toHaveText('99');
      await expect(badge.locator('[aria-hidden="true"]')).toHaveText('99');
    });

    test(`breadcrumb supports native keyboard navigation in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'breadcrumb', framework);
      const trail = body.getByRole('navigation', { name: 'Breadcrumb' }).first();
      await expect(trail.locator('[aria-current="page"]')).toHaveText('Breadcrumb');
      const direction = () => trail.locator('li + li').first().evaluate((item) =>
        Math.sign(new DOMMatrix(getComputedStyle(item, '::before').transform).m11),
      );
      expect(await direction()).toBe(1);
      await body.evaluate((node) => node.setAttribute('dir', 'rtl'));
      expect(await direction()).toBe(-1);
      await trail.evaluate((node) => node.setAttribute('dir', 'ltr'));
      expect(await direction()).toBe(1);
      await trail.getByRole('link', { name: 'Navigation' }).press('Enter');
      await expect(page.getByTestId('selected-title')).toHaveText('Tabs');
      await page.goBack();
      await expect(page.getByTestId('selected-title')).toHaveText('Breadcrumb');
    });

    test(`composite fields forward focus, validate and reset together in ${framework}`, async ({ page }) => {
      const errors: string[] = [];
      installRuntimeErrorHooks(page, errors);
      const body = await openFrameworkComponent(page, 'form', framework);
      const form = body.locator('.demo-block').filter({ hasText: 'Clear preferences' });
      await expect(form.getByText('On · Agreed · Art · 0 · 1 · 40')).toBeVisible();
      await form.locator('label').filter({ hasText: 'Day' }).click();
      const day = form.getByRole('radiogroup', { name: 'Day', exact: true });
      await expect(day.getByRole('radio', { name: '0' })).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(day.getByRole('radio', { name: '1' })).toHaveAttribute('aria-checked', 'true');
      const topics = form.getByRole('group', { name: 'Topics', exact: true });
      const art = topics.getByRole('checkbox', { name: 'Art' });
      await art.focus();
      await page.keyboard.down('Space');
      await page.keyboard.down('Space');
      await page.keyboard.up('Space');
      await expect(art).toHaveAttribute('aria-checked', 'false');
      await expect(topics).toHaveAttribute('aria-invalid', 'true');
      await expect(topics).toHaveAccessibleDescription('Choose a topic');
      await topics.getByRole('checkbox', { name: 'Travel' }).click();
      await expect(form.getByRole('alert')).toHaveCount(0);
      await expect(form.getByText('On · Agreed · Travel · 1 · 1 · 40')).toBeVisible();
      await form.getByRole('button', { name: 'Clear preferences' }).click();
      await expect(form.getByText('Off · Pending · None · – · – · 10')).toBeVisible();
      await expect(form.locator('[aria-checked="true"]')).toHaveCount(0);
      await expect(form.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '10');
      await expect(form.locator('.a-radio-button-group__bg')).toHaveCSS('opacity', '0');
      await expect(form.getByRole('alert')).toHaveCount(0);
      await day.getByRole('radio').first().focus();
      await page.keyboard.press('Tab');
      await expect(day).toHaveAccessibleDescription('Choose a day');
      assertNoRuntimeErrors(page, errors);
    });

    test(`checkbox toggles from the keyboard in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'checkbox', framework);
      const checkbox = body.getByRole('checkbox').first();
      const before = await checkbox.getAttribute('aria-checked');
      await checkbox.focus();
      await page.keyboard.press('Space');
      await expect(checkbox).toHaveAttribute('aria-checked', before === 'true' ? 'false' : 'true');
      await expect(checkbox).toBeFocused();
    });

    test(`standalone radio buttons handle zero and ignore disabled activation in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'radioButtonGroup', framework);
      const group = body.getByRole('radiogroup', { name: 'Plan' });
      const personal = group.getByRole('radio', { name: 'Personal' });
      const team = group.getByRole('radio', { name: 'Team' });
      await expect(personal).toHaveAttribute('aria-checked', 'false');
      await expect(team).toHaveAttribute('aria-disabled', 'true');
      await expect(team).toHaveAttribute('tabindex', '-1');
      await personal.press('Space');
      await expect(personal).toHaveAttribute('aria-checked', 'true');
      await team.dispatchEvent('click');
      await team.dispatchEvent('keydown', { key: 'Enter' });
      await expect(team).toHaveAttribute('aria-checked', 'false');
      await expect(personal).toHaveAttribute('aria-checked', 'true');
    });

    test(`narrow segmented controls keep labels and highlight aligned in ${framework}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 740 });
      const body = await openFrameworkComponent(page, 'radioButtonGroup', framework);
      const group = body.locator('.a-radio-button-group').first();
      await group.evaluate((el) => { el.style.width = '156px'; });
      const options = group.getByRole('radio');
      await expect(options).toHaveCount(3);
      await expect.poll(() => options.evaluateAll((items) => items.every(
        (item) => item.scrollWidth <= item.clientWidth + 1,
      ))).toBe(true);
      await options.first().focus();
      for (const key of ['End', 'Home']) {
        await page.keyboard.press(key);
        const selected = key === 'End' ? options.last() : options.first();
        await expect(selected).toBeFocused();
        await expect(selected).toHaveAttribute('aria-checked', 'true');
        await expect.poll(() => group.evaluate((root) => {
          const region = root.getBoundingClientRect();
          const option = root.querySelector('[aria-checked="true"]')!.getBoundingClientRect();
          const highlight = root.querySelector('.a-radio-button-group__bg')!.getBoundingClientRect();
          return option.left >= region.left - 1 && option.right <= region.right + 1 &&
            Math.abs(option.left - highlight.left) < 1 && Math.abs(option.width - highlight.width) < 1;
        })).toBe(true);
      }
    });

    for (const [id, nextKey] of [
      ['radio', 'ArrowDown'],
      ['radioButtonGroup', 'ArrowRight'],
    ] as const) {
      test(`${id} is a single tab stop with arrow navigation in ${framework}`, async ({ page }) => {
        const body = await openFrameworkComponent(page, id, framework);
        const radios = body.getByRole('radiogroup').first().getByRole('radio');
        const count = await radios.count();
        expect(count).toBeGreaterThan(2);
        await expect(radios.and(body.locator('[tabindex="0"]'))).toHaveCount(1);

        await radios.and(body.locator('[tabindex="0"]')).focus();
        await page.keyboard.press('Home');
        await expect(radios.first()).toBeFocused();
        await expect(radios.first()).toHaveAttribute('aria-checked', 'true');

        await page.keyboard.press(nextKey);
        await expect(radios.nth(1)).toBeFocused();
        await expect(radios.nth(1)).toHaveAttribute('aria-checked', 'true');
        await expect(radios.nth(1)).toHaveAttribute('tabindex', '0');
        await expect(radios.first()).toHaveAttribute('tabindex', '-1');

        await page.keyboard.press('End');
        await expect(radios.last()).toBeFocused();
        await expect(radios.last()).toHaveAttribute('aria-checked', 'true');

        await page.keyboard.press(nextKey);
        await expect(radios.first()).toBeFocused();
      });
    }

    test(`clickable text and upload are keyboard reachable in ${framework}`, async ({ page }) => {
      const text = await openFrameworkComponent(page, 'clickableText', framework);
      const primary = text.getByRole('button', { name: 'Primary' });
      await primary.focus();
      await expect(primary).toBeFocused();

      const upload = await openFrameworkComponent(page, 'upload', framework);
      const area = upload.locator('.a-upload').first();
      await expect(area).toHaveAttribute('role', 'button');
      await area.focus();
      const chooser = page.waitForEvent('filechooser');
      await page.keyboard.press('Enter');
      await chooser;
    });

    test(`upload resets the file and prevents disabled drops in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'upload', framework);
      const area = body.locator('.a-upload').first();
      const disabled = body.locator('.a-upload--disabled');
      await expect(disabled).toHaveText('Uploaded');
      await expect(disabled.locator('input')).toBeDisabled();
      for (const count of [1, 2]) {
        const choose = page.waitForEvent('filechooser');
        await area.click();
        await (await choose).setFiles({ name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('test') });
        await expect(body.getByText(`Last file: note.txt (${count})`)).toBeVisible();
        await expect(area.locator('input')).toHaveValue('');
      }
      const drag = (el: Locator, type: string) => el.evaluate((node, name) => {
        const event = new Event(name, { bubbles: true, cancelable: true });
        Object.defineProperty(event, 'dataTransfer', { value: { files: [new File(['test'], 'drop.txt')] } });
        return node.dispatchEvent(event);
      }, type);
      expect(await drag(disabled, 'dragenter')).toBe(false);
      await expect(disabled).toHaveText('Uploaded');
      expect(await drag(disabled, 'drop')).toBe(false);
      await expect(body.getByText('Last file: note.txt (2)')).toBeVisible();
      expect(await drag(area, 'drop')).toBe(false);
      await expect(body.getByText('Last file: drop.txt (3)')).toBeVisible();
    });

    test(`loading indicators loop only when motion is allowed in ${framework}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const body = await openFrameworkComponent(page, 'loading', framework);
      const dots = body.locator('.a-loading-circle');
      await expect(dots).toHaveCount(4);
      await expect(dots.first()).toHaveCSS('animation-name', 'a-loading-bounce');
      await expect(dots.last()).toHaveCSS('animation-iteration-count', 'infinite');
      // Production CSS may shorten 200ms to .2s and 0ms to 0s.
      const durationMs = () => page.locator('html').evaluate((el) => {
        const value = getComputedStyle(el).getPropertyValue('--anim-duration').trim();
        const match = /^(\d*\.?\d+)(ms|s)$/.exec(value);
        return match ? Number(match[1]) * (match[2] === 's' ? 1000 : 1) : NaN;
      });
      expect(await durationMs()).toBe(200);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(dots.first()).toHaveCSS('animation-name', 'none');
      await expect(dots.first()).toHaveCSS('opacity', '1');
      expect(await durationMs()).toBe(0);
      const spinner = await openFrameworkComponent(page, 'spinner', framework);
      await expect(spinner.locator('.a-spinner__inner').first()).toHaveCSS('animation-name', 'none');
      const progress = await openFrameworkComponent(page, 'progress', framework);
      await expect(progress.locator('.a-progress--indeterminate .a-progress__fill')).toHaveCSS('animation-name', 'none');
      await expect(progress.locator('.a-progress--active .a-progress__stripes')).toHaveCSS('animation-name', 'none');
    });

    test(`skeleton respects motion preferences in ${framework}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const body = await openFrameworkComponent(page, 'skeleton', framework);
      const line = body.locator('.a-skeleton--line').first();
      await expect(line).toHaveAttribute('aria-hidden', 'true');
      await expect(line).toHaveCSS('animation-name', 'none');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(line).toHaveCSS('animation-name', 'a-skeleton-shimmer');
      await expect(body.locator('.a-skeleton--block')).toHaveCSS('animation-name', 'none');
    });

    test(`slider keyboard steps stay aligned to the fractional minimum in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'slider', framework);
      const slider = body.locator('[role="slider"][aria-valuemin="0.5"]');
      await expect(slider).toHaveAttribute('aria-valuenow', '40.5');
      await slider.press('ArrowRight');
      await expect(slider).toHaveAttribute('aria-valuenow', '50.5');
      await slider.press('Home');
      await expect(slider).toHaveAttribute('aria-valuenow', '0.5');
      await slider.press('End');
      await expect(slider).toHaveAttribute('aria-valuenow', '100.5');
    });

    test(`images resolve loading, empty and changed sources in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'image', framework);
      const images = body.locator('.a-image');
      await expect(images.first().locator('.a-image__pic')).toHaveCSS('background-image', /logo\.png/);
      await expect(images.last()).toHaveText('Image unavailable');
      await buttonWithText(body, 'Load image').click();
      await expect(images.last().locator('.a-image__pic')).toHaveCSS('background-image', /logo\.png/);
      await buttonWithText(body, 'Clear image').click();
      await expect(images.last()).toHaveText('Image unavailable');
    });

    test(`images handle decode errors without IntersectionObserver in ${framework}`, async ({ page }) => {
      await page.addInitScript(() => { Object.defineProperty(window, 'IntersectionObserver', { value: undefined }); });
      await page.route('**/logo.png', (route) => route.fulfill({ contentType: 'image/png', body: 'invalid image' }));
      const body = await openFrameworkComponent(page, 'image', framework);
      await expect(body.locator('.a-image').first()).toHaveText('Failed to load');
      await expect(body.locator('.a-image').nth(1).locator('.a-image__pic')).toHaveCSS('background-image', /favicon\.png/);
    });

    test(`scroll regions support keyboard navigation in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'scrollArea', framework);
      const viewport = body.locator('.a-scroll-area__viewport').first();
      await viewport.focus();
      await expect(viewport).toBeFocused();
      await viewport.press('PageDown');
      await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
      const horizontal = body.locator('.a-scroll-area__viewport').nth(1);
      await horizontal.press('ArrowRight');
      await expect.poll(() => horizontal.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      const fade = body.locator('.a-scroll-fade:not(.a-scroll-area__viewport)').first();
      await fade.press('End');
      await expect.poll(() => fade.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    });

    test(`pagination moves to the next page in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'pagination', framework);
      const pagination = body.locator('.a-pagination').first();
      const selectedPage = pagination.locator('.a-pagination__page--selected').first();

      await expect(selectedPage).toContainText('1');
      await expect(pagination.getByRole('button', { name: 'Previous page' })).toBeDisabled();
      await pagination.getByRole('button', { name: 'Next page' }).press('Enter');

      await expect(selectedPage).toContainText('2');
      const shapes = body.locator('.a-pagination').last();
      await shapes.getByRole('button', { name: '20', exact: true }).press('Space');
      await expect(shapes.locator('[aria-current="page"]')).toHaveText('20');
      await expect(shapes.getByRole('button', { name: 'Next page' })).toBeDisabled();
      await shapes.getByRole('button', { name: 'Previous page' }).press('Enter');
      await expect(shapes.locator('[aria-current="page"]')).toHaveText('19');
      await page.setViewportSize({ width: 390, height: 844 });
      for (const row of await body.locator('.a-pagination').all()) {
        await expect.poll(() => row.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        for (const button of await row.getByRole('button').all()) {
          expect(await button.evaluate((el) => (el as HTMLElement).offsetWidth)).toBeGreaterThanOrEqual(24);
        }
      }
      if (framework === 'vue') {
        const marker = shapes.locator('.a-pagination__indicator');
        await expect.poll(async () => {
          const current = await shapes.locator('[aria-current="page"]').boundingBox();
          return Math.abs((await marker.boundingBox())!.x - current!.x);
        }).toBeLessThan(1);
      }
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`input text clears the trailing action as its width changes in ${framework}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const body = await openFrameworkComponent(page, 'input', framework);
      const field = body.locator('.a-input--has-post-button').first();
      const button = field.locator('.a-input__post-button');
      const space = () => field.evaluate((wrapper) => {
        const input = wrapper.querySelector('input')!;
        const action = wrapper.querySelector('.a-input__post-button')!;
        const textEnd = input.getBoundingClientRect().right - parseFloat(getComputedStyle(input).paddingRight);
        return action.getBoundingClientRect().left - textEnd;
      });
      await expect(button).toBeVisible();
      await field.locator('input').fill('A long search term that fills the entire available width');
      await expect.poll(space).toBeGreaterThanOrEqual(3);
      await button.evaluate((element) => { element.style.width = '139px'; });
      await expect.poll(space).toBeGreaterThanOrEqual(3);
      await button.evaluate((element) => { element.style.width = '72px'; });
      await expect.poll(space).toBeLessThanOrEqual(6);
    });

    test(`input and textarea accept typed text in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const inputBody = await openFrameworkComponent(page, 'input', framework);
      const input = inputBody.locator('.a-input__inner').first();

      await input.fill('AnyUI local e2e');
      await expect(input).toHaveValue('AnyUI local e2e');

      const textareaBody = await openFrameworkComponent(page, 'textarea', framework);
      const textarea = textareaBody.locator('.a-textarea__inner').first();

      await textarea.fill('Textarea coverage');
      await expect(textarea).toHaveValue('Textarea coverage');
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`otp input emits value and completion in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'otpInput', framework);
      const otp = body.locator('.a-otp-input').first();

      await otp.click();
      await page.keyboard.type('123456');

      await expect(body.getByText('Value: 123456')).toBeVisible();
      await expect(body.getByText('Completed: 123456')).toBeVisible();
      const input = otp.getByLabel('One-time code');
      await expect(input).toHaveValue('123456');
      await otp.locator('.a-otp-input__cell').nth(1).click();
      await page.keyboard.type('9');
      await expect(input).toHaveValue('193456');
      await input.press('End');
      await input.press('Backspace');
      await expect(input).toHaveValue('19345');
      await input.fill(' 78 90 12 ');
      await expect(input).toHaveValue('789012');
      await expect(body.getByText('Completed: 789012')).toBeVisible();
      await input.press('ControlOrMeta+a');
      await input.press('Backspace');
      await expect(input).toHaveValue('');
      const masked = body.locator('.a-otp-input').nth(1);
      await masked.locator('input').fill('1234');
      await expect(masked.locator('.a-otp-input__char')).toHaveText(['•', '•', '•', '•']);
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`modal keyboard navigation and non-closable policy in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'dialog', framework);
      const trigger = body.getByRole('button', { name: 'Basic', exact: true });
      await trigger.press('Enter');
      const dialog = page.getByRole('dialog', { name: 'Delete workspace' });
      const close = dialog.getByRole('button', { name: 'Close' });
      await expect(close).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(dialog.getByRole('button', { name: 'OK' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(close).toBeFocused();
      await trigger.focus();
      await expect(close).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await body.getByRole('button', { name: 'Persistent' }).press('Enter');
      const persistent = page.getByRole('dialog', { name: 'Persistent' });
      await expect(persistent).toBeVisible();
      await page.keyboard.press('Escape');
      await persistent.locator('.a-popup__mask').click({ position: { x: 4, y: 4 } });
      await expect(persistent).toBeVisible();
      await persistent.getByRole('button', { name: 'Cancel' }).press('Enter');
      await expect(persistent).toBeHidden();
      await expect(page.locator('body')).not.toHaveClass(/a-scroll-locked/);
    });

    test(`stacked drawer and dialog release focus and scroll one layer at a time in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'drawer', framework);
      const open = body.getByRole('button', { name: 'Default', exact: true });
      const doc = page.locator('body');
      const original = await doc.evaluate((node) => node.style.overflow);
      await open.press('Enter');
      const drawer = page.locator('.a-drawer');
      const details = drawer.getByRole('button', { name: 'Details' });
      await expect(details).toBeFocused();
      await details.press('Enter');
      const top = page.getByRole('dialog', { name: 'Drawer details' });
      await expect(top.getByRole('button', { name: 'Close' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(top).toBeHidden();
      await expect(details).toBeFocused();
      await expect(doc).toHaveClass(/a-scroll-locked/);
      await page.keyboard.press('Escape');
      await expect(drawer.locator('.a-drawer__body')).toBeHidden();
      await expect(open).toBeFocused();
      await expect(doc).not.toHaveClass(/a-scroll-locked/);
      expect(await doc.evaluate((node) => node.style.overflow)).toBe(original);
      await body.getByRole('button', { name: 'Glass 70%' }).press('Enter');
      await expect(drawer.locator('.a-drawer__body')).toBeVisible();
      expect(await drawer.locator('.a-drawer__body').evaluate((el) => (el as HTMLElement).style.backgroundColor)).toContain('70%');
      await page.evaluate(() => { location.hash = 'button'; });
      await expect(drawer).toHaveCount(0);
      await expect(doc).not.toHaveClass(/a-scroll-locked/);
    });

    test(`dialog opens and closes in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'dialog', framework);

      await buttonWithText(body, 'Basic').click();

      const dialog = page.locator('.a-dialog').filter({ hasText: 'Delete workspace' }).first();
      await expect(dialog).toBeVisible();

      await dialog.locator('.a-dialog__close').click();

      await expect(dialog).toBeHidden();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`drawer opens a dismissible panel in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'drawer', framework);

      await buttonWithText(body, 'Default').click();

      const drawer = page.locator('.a-drawer__body').filter({ hasText: 'Drawer' }).first();
      await expect(drawer).toBeVisible();

      await buttonWithText(drawer, 'Close').click();

      await expect(drawer).toBeHidden();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`popup opens and closes in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'popup', framework);

      await buttonWithText(body, 'Open popup').click();

      const popup = page.locator('.a-popup').filter({ hasText: 'bare popup panel' }).first();
      await expect(popup).toBeVisible();

      await buttonWithText(popup, 'Close').click();

      await expect(popup).toBeHidden();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`list rows keep their primary and secondary actions independent in ${framework}`, async ({ page }) => {
      const item = await openFrameworkComponent(page, 'item', framework);
      const primary = item.getByRole('button', { name: /Sync across devices/ });
      const secondary = item.getByRole('button', { name: 'Configure' });
      await primary.press('Enter');
      await expect(item.getByText('sync', { exact: true })).toBeVisible();
      await secondary.press('Space');
      await expect(item.getByText('configure', { exact: true })).toBeVisible();
      await primary.click();
      await expect(item.getByText('sync', { exact: true })).toBeVisible();
      await secondary.click();
      await expect(item.getByText('configure', { exact: true })).toBeVisible();
      const list = await openFrameworkComponent(page, 'listView', framework);
      await list.getByRole('button', { name: 'Avatar', exact: true }).first().press('Enter');
      await expect(list.getByText('Last clicked: Avatar')).toBeVisible();
      await list.getByRole('button', { name: 'View', exact: true }).first().click();
      await expect(list.getByText('Last clicked: View')).toBeVisible();
      const menu = await openFrameworkComponent(page, 'listMenu', framework);
      await expect(menu.locator('.a-list-menu')).toHaveClass(/a-list-menu--selected-solid/);
      const next = menu.getByRole('button', { name: 'Storage' });
      await next.press('Space');
      await expect(next).toHaveAttribute('aria-current', 'true');
      await expect(menu.locator('.a-list-menu__item--selected')).toHaveText('Storage');
    });

    test(`menu keyboard navigation skips disabled actions and restores focus in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'dropdownMenu', framework);
      const trigger = body.getByRole('button', { name: 'Open Menu', exact: true });
      await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
      await expect(trigger.locator('..')).not.toHaveAttribute('tabindex', '0');
      await trigger.press('Enter');
      const menu = page.getByRole('menu');
      await expect(menu).toHaveCount(1);
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const row = (name: string) => menu.getByRole('menuitem', { name, exact: true });
      await expect(row('Edit')).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(row('Duplicate')).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(row('Delete')).toBeFocused();
      await expect(row('Archive')).toHaveAttribute('aria-disabled', 'true');
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.press('ArrowUp');
      await expect(row('Delete')).toBeFocused();
      await page.keyboard.press('Home');
      await expect(row('Edit')).toBeFocused();
      await page.keyboard.press('Space');
      await expect(body.getByText('edit (Edit)')).toBeVisible();
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.press('Space');
      await expect(row('Edit')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(menu).toBeHidden();
      await body.getByText('Disabled Dropdown', { exact: true }).click();
      await expect(menu).toBeHidden();
    });

    test(`opening a short scrollable menu from the end reveals its focus in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'popupMenu', framework);
      await page.addStyleTag({ content: '.a-popper__popup[role=menu] .a-popup-menu { max-height: 84px; }' });
      const trigger = body.locator('.a-popper__trigger').nth(1);
      await trigger.press('ArrowUp');
      const items = page.getByRole('menuitem');
      await expect(items.last()).toBeFocused();
      await expect(items.last()).toBeInViewport({ ratio: 0.95 });
      await page.keyboard.press('ArrowDown');
      await expect(items.first()).toBeFocused();
      await expect(items.first()).toBeInViewport({ ratio: 0.95 });
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });

    test(`plain menu triggers and context menus can be operated by keyboard in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'popupMenu', framework);
      const triggers = body.locator('.a-popper__trigger');
      const click = triggers.nth(1);
      await expect(click).toHaveAttribute('tabindex', '0');
      await click.press('Enter');
      const menu = page.getByRole('menu');
      await expect(menu.getByRole('menuitem').first()).toBeFocused();
      await page.keyboard.press('End');
      await expect(menu.getByRole('menuitem').last()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(click).toBeFocused();
      const context = triggers.filter({ hasText: 'contextmenu' }).first();
      await context.press('Shift+F10');
      await expect(menu.getByRole('menuitem').first()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await context.click({ button: 'right' });
      await expect(menu).toBeVisible();
      await body.locator('.demo-block__label').first().click();
      await expect(menu).toBeHidden();
    });

    test(`tooltip focus, dismissal and viewport bounds in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'tooltip', framework);
      const trigger = body.getByRole('button', { name: 'Top', exact: true });
      const tip = page.getByRole('tooltip');
      await trigger.focus();
      await expect(tip).toHaveText('Tooltip on top');
      await expect(trigger).toHaveAccessibleDescription('Tooltip on top');
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
      await expect(trigger).not.toHaveAttribute('aria-describedby', /.+/);
      await page.setViewportSize({ width: 390, height: 844 });
      const edge = body.getByRole('button', { name: 'Right', exact: true });
      await edge.scrollIntoViewIfNeeded();
      await edge.hover();
      await expect(tip).toBeVisible();
      await expect.poll(() => tip.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.left >= 0 && box.right <= window.innerWidth;
      })).toBe(true);
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
      const delayed = body.getByRole('button', { name: /Open Delay/ });
      await delayed.focus();
      await expect(tip).toBeHidden();
      await expect(tip).toHaveText('Shows after 500ms');
      await body.getByRole('button', { name: 'Disabled Tooltip', exact: true }).focus();
      await expect(tip).toBeHidden();
    });

    test(`popper reacts to rapid toggles, manual calls and outside dismissal in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'popper', framework);
      const trigger = body.getByRole('button', { name: 'Click', exact: true });
      await trigger.evaluate((el: HTMLElement) => { el.click(); el.click(); });
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.click();
      const panel = page.getByText('Click panel', { exact: true });
      await expect(panel).toBeVisible();
      await body.getByRole('button', { name: 'Right click', exact: true }).click({ button: 'right' });
      await expect(panel).toBeHidden();
      await expect(page.getByText('Context panel', { exact: true })).toBeVisible();
      const manual = body.getByRole('button', { name: 'Open', exact: true });
      await manual.click();
      await expect(page.getByText('Manual panel', { exact: true })).toBeVisible();
      await manual.click();
      const close = page.locator('.a-popper__popup').getByRole('button', { name: 'Close', exact: true });
      await close.click();
      await expect(close).toBeHidden();
    });

    test(`dropdown menu emits enabled item command in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'dropdownMenu', framework);

      await buttonWithText(body, 'Open Menu').click();

      const menu = page.locator('.a-dropdown-menu').first();
      await expect(menu).toBeVisible();
      await menu.getByText('Duplicate').click();

      await expect(body.getByText('duplicate (Duplicate)')).toBeVisible();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`message and toast services render feedback in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      await page.setViewportSize({ width: 320, height: 740 });
      const messageBody = await openFrameworkComponent(page, 'message', framework);
      await buttonWithText(messageBody, 'Info').click();

      const notice = page.locator('.a-message-container').getByRole('status').filter({ hasText: 'info' });
      await expect(notice).toBeVisible();
      await expect.poll(() => notice.evaluate((el: HTMLElement) => el.offsetWidth)).toBeLessThanOrEqual(288);
      await expect.poll(() => messageBody.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);

      await buttonWithText(messageBody, 'Error').click();
      const error = page.locator('.a-message-container').getByRole('alert');
      await expect(error).toContainText('10 MB limit');
      const text = error.locator('.a-message__text');
      await expect.poll(() => text.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      await expect.poll(() => error.evaluate((el: HTMLElement) => el.offsetHeight)).toBeGreaterThan(40);

      const toastBody = await openFrameworkComponent(page, 'toast', framework);

      await buttonWithText(toastBody, 'Sticky').click();

      const toast = page.locator('.a-toast').first();
      await expect(toast).toBeVisible();
      // Sample the entrance too. The settled position alone misses spring overshoot.
      const left = await toast.evaluate(async (el) => {
        const start = performance.now();
        let min = el.getBoundingClientRect().left;
        while (performance.now() - start < 400) {
          await new Promise(requestAnimationFrame);
          min = Math.min(min, el.getBoundingClientRect().left);
        }
        return min;
      });
      expect(left).toBeGreaterThanOrEqual(0);
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`confirm modal opens with expected actions in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'confirmModal', framework);

      await buttonWithText(body, 'click me').click();

      const dialog = page.locator('.a-dialog').filter({ hasText: 'Save changes' }).first();
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText('Your changes will be saved to the cloud.')).toBeVisible();

      await buttonWithText(dialog, 'Save').click();

      await expect(dialog).toBeHidden();
      assertNoRuntimeErrors(page, runtimeErrors);
    });

    test(`reopening after two pending hides keeps the fullscreen mask in ${framework}`, async ({ page }) => {
      await page.clock.install();
      const body = await openFrameworkComponent(page, 'loadingMask', framework);
      const button = buttonWithText(body, 'Show fullscreen for 2s');
      // Two concurrent jobs finish together. A third starts during fade-out.
      await button.evaluate((el: HTMLElement) => { el.click(); el.click(); });
      const mask = page.locator('.a-loading-mask--fullscreen');
      await expect(mask).toHaveCount(1);
      await page.clock.fastForward(2010);
      await button.evaluate((el: HTMLElement) => el.click());
      await page.clock.fastForward(500);
      await expect(mask).toHaveText('Hold on...');
      await page.clock.fastForward(2000);
      await expect(mask).toHaveCount(0);
    });

    test(`loading mask toggles over content in ${framework}`, async ({ page }) => {
      const runtimeErrors: string[] = [];
      installRuntimeErrorHooks(page, runtimeErrors);

      const body = await openFrameworkComponent(page, 'loadingMask', framework);

      await buttonWithText(body, 'Start loading').click();

      await expect(
        body.locator('.a-loading-mask').filter({ hasText: 'Loading...' }).first(),
      ).toBeVisible();

      await buttonWithText(body, 'Stop loading').click();

      await expect(
        body.locator('.a-loading-mask').filter({ hasText: 'Loading...' }).first(),
      ).toBeHidden();
      assertNoRuntimeErrors(page, runtimeErrors);
    });
  }
});

test.describe('touch controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const framework of frameworks) {
    test(`glass switch accepts a tap above the visible track in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'switch', framework);
      await page.getByTestId('glass-toggle').tap();
      const control = body.getByRole('switch', { name: 'Weekly digest' });
      await expect(control).not.toBeChecked();
      const rect = await control.boundingBox();
      if (!rect) throw new Error('Missing switch track');
      await page.touchscreen.tap(rect.x + rect.width / 2, rect.y - 6);
      await expect(control).toBeChecked();
      await expect(body.getByRole('switch', { name: 'Notifications' })).toBeChecked();
    });

    test(`plain menu triggers and rows are sized for touch in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'popupMenu', framework);
      const trigger = body.locator('.a-popper__trigger').nth(1);
      await expect(trigger).toBeVisible();
      expect((await trigger.boundingBox())?.height).toBeGreaterThanOrEqual(48);
      await trigger.tap();
      const item = page.getByRole('menuitem').first();
      await expect(item).toBeVisible();
      await expect.poll(async () => (await item.boundingBox())?.height).toBeGreaterThanOrEqual(48);
      await body.locator('.demo-block__label').first().tap();
      await expect(page.getByRole('menu')).toBeHidden();
    });

    test(`select opens above the fold and accepts a tap in ${framework}`, async ({ page }) => {
      const body = await openFrameworkComponent(page, 'select', framework);
      const control = body.getByRole('combobox', { name: 'Large' });
      await control.tap();
      const option = page.getByRole('option', { name: 'Item 5' });
      await option.tap();
      await expect(control).toHaveValue('Item 5');
      await expect(control).toHaveAttribute('aria-expanded', 'false');
    });

    test(`step buttons and remote suggestions accept taps in ${framework}`, async ({ page }) => {
      const numeric = await openFrameworkComponent(page, 'inputNumber', framework);
      const increase = numeric.getByRole('button', { name: 'Increase' }).first();
      const buttonBounds = await increase.boundingBox();
      expect(buttonBounds?.height).toBeGreaterThanOrEqual(48);
      expect(buttonBounds?.width).toBeGreaterThanOrEqual(48);
      await increase.tap();
      await expect(numeric.locator('output')).toHaveText('Quantity: 0.3');

      const body = await openFrameworkComponent(page, 'autocomplete', framework);
      const input = body.getByRole('combobox', { name: 'Search the city directory' });
      await input.tap();
      await input.fill('bo');
      const option = body.getByRole('option', { name: 'Boston' });
      await expect(option).toBeVisible();
      const optionBounds = await option.boundingBox();
      expect(optionBounds?.height).toBeGreaterThanOrEqual(48);
      await option.tap();
      await expect(input).toHaveValue('Boston');
      await expect(input).toHaveAttribute('aria-expanded', 'false');
    });
  }
});
