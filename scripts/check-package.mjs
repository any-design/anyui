import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdtemp,
  mkdir,
  readdir,
  readFile,
  realpath,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, createServer } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Exercise the tarball, without workspace aliases, to catch missing exports,
// browser-only SSR bundles, and declarations that reject ordinary usage.
const root = await realpath(join(dirname(fileURLToPath(import.meta.url)), '..'));
const temp = await mkdtemp(join(tmpdir(), 'anyui-package-'));
let server;
try {
  const [pack] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--pack-destination', temp], {
      cwd: root,
      encoding: 'utf8',
    }),
  );
  const modules = join(temp, 'node_modules');
  const installed = join(modules, '@any-design', 'anyui');
  await mkdir(installed, { recursive: true });
  execFileSync('tar', ['-xzf', join(temp, pack.filename), '-C', installed, '--strip-components=1']);
  // Reuse installed peers, but resolve AnyUI itself exclusively from its tarball.
  for (const entry of await readdir(join(root, 'node_modules'))) {
    if (entry.startsWith('.') || entry === '@any-design') continue;
    await symlink(join(root, 'node_modules', entry), join(modules, entry), 'dir');
  }
  const entry = await readFile(join(installed, 'dist/svelte/index.d.ts'), 'utf8');
  const components = [
    ...entry.matchAll(/export \{ default as (\w+) \} from ['"]\.\/components\//g),
  ].map((match) => match[1]);
  assert.ok(components.length >= 76, 'Expected the full Svelte component surface');
  await writeFile(join(temp, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  await writeFile(
    join(temp, 'frameworks.mjs'),
    `
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createSSRApp, h } from 'vue';
import * as VueUI from '@any-design/anyui/vue';
import * as ReactUI from '@any-design/anyui/react';
import { renderToString } from 'vue/server-renderer';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button as VueButton, AButton, Badge, ABadge, Breadcrumb, ABreadcrumb, Skeleton, ASkeleton, InputNumber, AInputNumber, Autocomplete, AAutocomplete } from '@any-design/anyui';
import { Button as VueSubpathButton } from '@any-design/anyui/vue';
import { Button as ReactButton, Badge as ReactBadge, Breadcrumb as ReactBreadcrumb, Skeleton as ReactSkeleton, InputNumber as ReactInputNumber, Autocomplete as ReactAutocomplete } from '@any-design/anyui/react';
import { AnyUIResolver } from '@any-design/anyui/resolver';
const require = createRequire(import.meta.url);
const app = createSSRApp({});
app.use(VueUI.default);
const aliases = Object.keys(VueUI).filter((key) => /^A[A-Z]/.test(key) && VueUI[key] === VueUI[key.slice(1)]);
assert.ok(aliases.length >= 76);
const inventory = ${JSON.stringify(components)};
assert.deepEqual(aliases.map((name) => name.slice(1)).sort(), [...inventory].sort());
assert.equal(ReactUI.default.components.length, inventory.length);
for (const name of inventory) {
  assert.ok(ReactUI[name] && ReactUI.default.components.includes(ReactUI[name]), 'Missing React component ' + name);
  assert.ok(VueUI[name], 'Missing Vue component ' + name);
}
for (const key of aliases) {
  assert.equal(app.component(key), VueUI[key], 'Missing global component ' + key);
  for (const styleType of ['css', 'scss']) {
    const result = AnyUIResolver({ styleType }).resolve(key);
    assert.equal(result?.name, key.slice(1), 'Cannot resolve ' + key);
    for (const style of result.sideEffects ?? []) assert.ok(require.resolve(style));
  }
}
for (const helper of ['message', 'toast', 'confirmModal', 'loadingMask']) {
  assert.equal(app.config.globalProperties['$' + helper], VueUI[helper]);
}
for (const library of [VueUI, ReactUI]) {
  library.message.info('Server render');
  library.toast.info('Server render');
  library.loadingMask.show();
  library.loadingMask.hide();
  assert.equal(await library.confirmModal({}), false);
}
assert.match(await renderToString(h(VueUI.AToast, { title: 'Saved' })), /Saved/);
assert.equal(AnyUIResolver().resolve('AProductCard'), undefined);
assert.equal(AnyUIResolver().resolve('Array'), undefined);
const exclude = AnyUIResolver({ blacklist: ['AButton', /^AInput/g] });
assert.equal(exclude.resolve('AButton'), undefined);
assert.equal(exclude.resolve('AInput'), undefined);
assert.equal(exclude.resolve('AInputNumber'), undefined);
assert.equal(AnyUIResolver({ importStyle: false }).resolve('ATabs').sideEffects, undefined);
for (const [key, dependency] of [['ACheckboxGroup', 'checkbox'], ['AAccordionItem', 'collapse'], ['ATooltip', 'popper'], ['AChat', 'virtualList']]) {
  assert.ok(AnyUIResolver().resolve(key).sideEffects.some(path => path.endsWith('/' + dependency + '.css')));
}
assert.equal(VueButton, AButton);
assert.equal(VueButton, VueSubpathButton);
assert.match(await renderToString(h(VueButton, {}, () => 'Vue package')), /Vue package/);
assert.match(renderToStaticMarkup(createElement(ReactButton, {}, 'React package')), /React package/);
for (const [component, alias, name] of [[Badge, ABadge, 'Badge'], [Breadcrumb, ABreadcrumb, 'Breadcrumb'], [Skeleton, ASkeleton, 'Skeleton'], [InputNumber, AInputNumber, 'InputNumber'], [Autocomplete, AAutocomplete, 'Autocomplete']]) {
  assert.equal(component, alias);
  const resolved = AnyUIResolver().resolve('A' + name);
  assert.equal(resolved.name, name);
  for (const style of resolved.sideEffects) assert.ok(require.resolve(style));
  if (name === 'InputNumber' || name === 'Autocomplete') assert.ok(resolved.sideEffects.some(path => path.endsWith('/input.css')));
}
for (const html of [
  await renderToString(h(InputNumber, { modelValue: 0.25 })),
  renderToStaticMarkup(createElement(ReactInputNumber, { modelValue: 0.25 })),
]) assert.ok(html.includes('type="number"') && html.includes('value="0.25"'));
for (const html of [
  await renderToString(h(Autocomplete, { modelValue: 'Kyoto' })),
  renderToStaticMarkup(createElement(ReactAutocomplete, { modelValue: 'Kyoto' })),
]) assert.ok(html.includes('role="combobox"') && html.includes('value="Kyoto"') && html.includes('aria-expanded="false"'));
for (const markup of [
  await renderToString(h(VueUI.Card, null, { default: () => h('a', { href: '/help' }, 'Help') })),
  renderToStaticMarkup(createElement(ReactUI.Card, null, createElement('a', { href: '/help' }, 'Help'))),
]) {
  assert.ok(markup.startsWith('<div') && markup.includes('href="/help"'));
}
for (const markup of [
  await renderToString(h(VueUI.Card, { link: '/docs' })),
  renderToStaticMarkup(createElement(ReactUI.Card, { link: '/docs' })),
]) assert.ok(markup.startsWith('<a ') && markup.includes('href="/docs"'));
const row = { id: 'row-0', __listIndex: 0, __itemHeight: 32, __itemScrollTop: 0 };
const warnings = [];
const standalone = createSSRApp({
  render: () => h('div', [
    h(VueUI.VirtualListItem, null, () => 'Custom row'),
    h(VueUI.VirtualListItem, { item: row }, () => 'Indexed row'),
  ]),
});
standalone.config.warnHandler = message => warnings.push(message);
const rowMarkup = await renderToString(standalone);
assert.deepEqual(warnings, []);
assert.match(rowMarkup, /Custom row/);
for (const markup of [
  rowMarkup,
  renderToStaticMarkup(createElement(ReactUI.VirtualListItem, { item: row }, 'Indexed row')),
]) assert.ok(markup.includes('data-index="0"') && markup.includes('data-id="row-0"') && markup.includes('Indexed row'));
for (const markup of [
  await renderToString(h(VueUI.ListMenuItem, { text: 'Zero', value: 0, selected: 0 })),
  renderToStaticMarkup(createElement(ReactUI.ListMenuItem, { text: 'Zero', value: 0, selected: 0 })),
]) assert.ok(markup.includes('aria-current="true"') && markup.includes('Zero'));
for (const markup of [
  await renderToString(h(VueUI.Form, { modelValue: {} }, {
    default: () => h(VueUI.FormItem, { label: 'Range' }, {
      default: () => [h(VueUI.Input), h(VueUI.Input)],
    }),
  })),
  renderToStaticMarkup(createElement(ReactUI.Form, { modelValue: {} },
    createElement(ReactUI.FormItem, { label: 'Range' },
      createElement(ReactUI.Input), createElement(ReactUI.Input)))),
]) {
  const ids = markup.match(/ id="[^"]+"/g) ?? [];
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(markup.split('aria-labelledby=').length - 1, 2);
}
const items = [{ label: 'Home', href: '/' }, { label: 'Settings' }];
for (const markup of [
  await renderToString(h(Breadcrumb, { items })),
  renderToStaticMarkup(createElement(ReactBreadcrumb, { items })),
]) {
  assert.ok(markup.includes('href="/"'));
  assert.match(markup, /aria-current="page"/);
}
for (const markup of [
  await renderToString(h(Badge, { count: 108 })),
  renderToStaticMarkup(createElement(ReactBadge, { count: 108 })),
]) {
  assert.ok(markup.includes('99+') && markup.includes('108'));
}
assert.match(await renderToString(h(Skeleton, { animated: false })), /aria-hidden="true"/);
assert.doesNotMatch(renderToStaticMarkup(createElement(ReactSkeleton, { animated: false })), /a-skeleton--animated/);
assert.ok(AnyUIResolver().resolve('AButton'));
assert.ok(require('@any-design/anyui/vue/resolver').AnyUIResolver().resolve('AButton'));
for (const style of ['index.css', 'index.scss', 'components/button.css', 'components/tabs.css']) {
  assert.ok(require.resolve('@any-design/anyui/styles/' + style));
}
`,
  );
  await import(pathToFileURL(join(temp, 'frameworks.mjs')).href);
  console.log('Packed Vue/React SSR, resolver, aliases, and style exports passed.');

  await writeFile(
    join(temp, 'Consumer.svelte'),
    `
<script lang="ts">
  import { Button, Card, Tabs, Tab, TabPanel, Badge, Breadcrumb, Skeleton, Autocomplete, InputNumber } from '@any-design/anyui/svelte';
  import { message, toast, loadingMask } from '@any-design/anyui/svelte';
  import * as SvelteUI from '@any-design/anyui/svelte';
  const inventory = ${JSON.stringify(components)} as const;
  if (SvelteUI.default.components.length !== inventory.length) throw new Error('Incomplete Svelte manifest');
  for (const name of inventory) {
    if (!SvelteUI[name] || !SvelteUI.default.components.includes(SvelteUI[name])) {
      throw new Error('Missing Svelte component ' + name);
    }
  }
  if (typeof document === 'undefined') {
    message.info('Server render');
    toast.info('Server render');
    loadingMask.show();
    loadingMask.hide();
  }
  let clicks = $state(0);
</script>
<Button onClick={() => clicks++}>Svelte package {clicks}</Button>
<Card><a href="/help">Help</a></Card>
<Card link="/docs">Docs</Card>
<SvelteUI.Form modelValue={{}}>
  <SvelteUI.FormItem label="Range">
    <SvelteUI.Input /><SvelteUI.Input />
  </SvelteUI.FormItem>
</SvelteUI.Form>
<SvelteUI.ListMenuItem text="Zero" value={0} selected={0} />
<SvelteUI.VirtualListItem item={{ id: 'row-0', __listIndex: 0, __itemHeight: 32, __itemScrollTop: 0 }}>
  Indexed row
</SvelteUI.VirtualListItem>
<InputNumber modelValue={0.25} />
<Autocomplete modelValue="Kyoto" />
<Badge count={108} />
<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Settings' }]} />
<Skeleton animated={false} />
<Tabs>
  <Tab>First tab</Tab><Tab>Second tab</Tab>
  <TabPanel>First packed panel</TabPanel><TabPanel>Second packed panel</TabPanel>
</Tabs>
`,
  );
  const config = {
    root: temp,
    configFile: false,
    logLevel: 'error',
    plugins: [svelte({ configFile: false })],
    ssr: { noExternal: ['@any-design/anyui', '@iconify/svelte'] },
  };
  // This one-shot SSR check needs no watcher or shared HMR port.
  server = await createServer({
    ...config,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  const { default: Consumer } = await server.ssrLoadModule('/Consumer.svelte');
  const { render } = await server.ssrLoadModule('svelte/server');
  const result = render(Consumer);
  const html = result.body ?? result.html;
  assert.match(html, /Svelte package 0/);
  const ids = html.match(/ id="[^"]+"/g) ?? [];
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(html.split('aria-labelledby=').length >= 3);
  assert.ok(html.includes('aria-current="true"') && html.includes('Zero'));
  assert.ok(html.includes('data-index="0"') && html.includes('data-id="row-0"') && html.includes('Indexed row'));
  assert.match(html, /<div class="a-card [^>]*>.*href="\/help"/s);
  assert.match(html, /<a [^>]*href="\/docs"/);
  assert.match(html, /First packed panel/);
  assert.ok(html.includes('99+') && html.includes('108'));
  assert.match(html, /aria-current="page"/);
  assert.match(html, /a-skeleton--line/);
  assert.ok(html.includes('role="combobox"') && html.includes('value="Kyoto"'));
  assert.ok(html.includes('type="number"') && html.includes('value="0.25"'));
  assert.doesNotMatch(html, /a-skeleton--animated/);
  assert.doesNotMatch(html, /Second packed panel/);
  assert.match(html, /role="tab"[^>]*aria-selected="true"/);
  await server.close();
  server = undefined;
  await build({
    ...config,
    build: {
      write: false,
      lib: { entry: join(temp, 'Consumer.svelte'), formats: ['es'], fileName: 'consumer' },
    },
  });
  console.log('Packed Svelte SSR, default tab selection, and client compilation passed.');

  await writeFile(
    join(temp, 'consumer.ts'),
    `
import type { ComponentProps } from 'svelte';
import * as Svelte from '@any-design/anyui/svelte';
import { Button as ReactButton, InputNumber as ReactNumber, Autocomplete as ReactComplete } from '@any-design/anyui/react';
import { createElement } from 'react';
import { Button as VueButton, InputNumber as VueNumber, Autocomplete as VueComplete } from '@any-design/anyui/vue';
import { createSSRApp, h } from 'vue';
import * as VueUI from '@any-design/anyui/vue';
import { AnyUIResolver } from '@any-design/anyui/resolver';
${components.map((name) => `const ${name}Props = {} satisfies ComponentProps<typeof Svelte.${name}>;`).join('\n')}
const button = { type: 'primary', onClick: () => {} } satisfies ComponentProps<typeof Svelte.Button>;
const tabs = { modelValue: 'second', onChange: () => {} } satisfies ComponentProps<typeof Svelte.Tabs>;
const numeric = { modelValue: null, step: 0.25, onChange: (value: number | null) => {} } satisfies ComponentProps<typeof Svelte.InputNumber>;
const suggest = { fetchSuggestions: async (query: string, signal: AbortSignal) => [query] } satisfies ComponentProps<typeof Svelte.Autocomplete>;
createElement(ReactNumber, numeric);
createElement(ReactComplete, suggest);
h(VueNumber, numeric);
h(VueComplete, suggest);
createElement(ReactButton, { type: 'primary' }, 'React');
h(VueButton, { type: 'primary' });
AnyUIResolver({ styleType: 'css' }).resolve('AButton');
const checkbox = { label: 0 } satisfies ComponentProps<typeof Svelte.Checkbox>;
const message = { icon: { body: '<path />' } } satisfies ComponentProps<typeof Svelte.Message>;
`,
  );
  await writeFile(
    join(temp, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmit: true,
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        esModuleInterop: true,
        skipLibCheck: false,
        types: [],
      },
      files: ['consumer.ts'],
    }),
  );
  execFileSync(
    process.execPath,
    [join(root, 'node_modules/typescript/bin/tsc'), '-p', join(temp, 'tsconfig.json')],
    {
      cwd: temp,
      stdio: 'inherit',
    },
  );
  console.log(
    `Packed declarations passed (${components.length} Svelte components and Vue/React consumers).`,
  );
  console.log(`Package verified: ${pack.filename}`);
} finally {
  await server?.close();
  await rm(temp, { recursive: true, force: true });
}
