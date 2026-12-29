# AnyUI

<br>

<div align="center">
<img src="./assets/logo.png" width="240">

[English](README.md) | [中文](README-zh_CN.md)

AnyUI is a cute multi-framework design system and UI component library for Vue, React, and Svelte.

IMPORTANT: This project is still a work in progress.

</div>

<br>

## Install

```bash
pnpm add @any-design/anyui
```

### Headless shadcn Install

AnyUI also ships a shadcn-compatible GitHub registry for no-prompt installation:

```bash
pnpm dlx shadcn@latest add any-design/anyui/vue --yes --silent
pnpm dlx shadcn@latest add any-design/anyui/react --yes --silent
pnpm dlx shadcn@latest add any-design/anyui/svelte --yes --silent
```

These commands install the required packages, add AnyUI's stylesheet to your shadcn CSS
file, and create a framework entry file under `@/lib/anyui-vue`, `@/lib/anyui-react`,
or `@/lib/anyui-svelte`.

AnyUI publishes one package with framework-scoped entrypoints:

```ts
import AnyUI from '@any-design/anyui/vue';
import { Button as ReactButton } from '@any-design/anyui/react';
import { Button as SvelteButton } from '@any-design/anyui/svelte';
import '@any-design/anyui/styles/index.css';
```

The default package entry remains the Vue build for compatibility, but new Vue code should prefer `@any-design/anyui/vue`.

## Vue

```ts
import { createApp } from 'vue';
import AnyUI from '@any-design/anyui/vue';
import '@any-design/anyui/styles/index.css';

const app = createApp(App);

app.use(AnyUI);
app.mount('#app');
```

### Import On Demand

```bash
pnpm add -D unplugin-vue-components unplugin-auto-import
```

```ts
import { AnyUIResolver } from '@any-design/anyui/vue/resolver';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      resolvers: [AnyUIResolver()],
    }),
    Components({
      resolvers: [AnyUIResolver()],
    }),
  ],
});
```

## React

```tsx
import { Button } from '@any-design/anyui/react';
import '@any-design/anyui/styles/index.css';

export function Example() {
  return <Button type="primary">Button</Button>;
}
```

## Svelte

```svelte
<script lang="ts">
  import { Button } from '@any-design/anyui/svelte';
  import '@any-design/anyui/styles/index.css';
</script>

<Button type="primary">Button</Button>
```

## Monorepo Development

AnyUI uses pnpm workspaces and Turbo.

```bash
pnpm install
pnpm run dev
pnpm run build
pnpm run dist
pnpm run typecheck
pnpm run test:unit
pnpm run test:e2e:all
pnpm run check:package
```

Workspace packages live under `packages/vue`, `packages/react`, and `packages/svelte`. Build with `pnpm run build` to preserve the maintained framework sources. Patch complete React and Svelte implementations directly alongside Vue changes. `pnpm run generate` checks every output before writing and stops if any existing file differs from the template. To regenerate generator-owned code, use `pnpm run generate --overwrite` in an isolated checkout and copy back only the intended changes. This option overwrites maintained implementations.

`pnpm run dev` starts the website and mounts the multi-framework testground at `/testground/`, so docs and component previews run as one local site. The testground renders every component with Vue, React, and Svelte side by side against the library sources — see [its README](./packages/testground/README.md).

## Custom Theme

See [Theme Customization](./docs/theme/customization.md) and the [Design Tokens reference](./docs/theme/tokens.md) for more details.

## Liquid Glass Style

AnyUI ships an optional liquid glass style. Surface components (buttons, cards, inputs, dropdowns, messages, drawers, etc.) become translucent with a backdrop blur and a specular highlight, in both light and dark themes.

Enable it globally:

```html
<html data-anyui-style="glass">
```

Or scope it to a subtree:

```html
<div class="a-glass">
  <a-card>...</a-card>
</div>
```

Note: floating elements teleported to `<body>` (popper, message, select dropdown) only pick the style up in global mode.

## Testground

We've deployed a testground where you can explore the UI components:

[https://anyui.pwp.sh/testground/](https://anyui.pwp.sh/testground/)

## License

[MIT](LICENSE)
