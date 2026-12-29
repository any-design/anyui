# Design Tokens

AnyUI's visual language ("cute, fresh, modern") is built on a small set of CSS custom properties. Every component reads them with a fallback, so you can re-skin the library globally — or per subtree — by overriding a handful of variables.

All tokens are defined in `packages/vue/src/styles/theme/tokens.scss` and shipped inside `@any-design/anyui/styles/index.css` (or `theme.css`).

## Radius scale

Generous roundness is the core of the cute tone.

| Token | Default | Typical usage |
| --- | --- | --- |
| `--a-radius-xs` | `6px` | tiny indicators, sliding highlights |
| `--a-radius-sm` | `10px` | inputs, menu items, small controls |
| `--a-radius` | `14px` | buttons, messages, dropdown panels |
| `--a-radius-lg` | `18px` | large buttons, drawers |
| `--a-radius-xl` | `22px` | cards, panels |
| `--a-radius-full` | `999px` | pills, dots, round controls |

## Controls and text

| Size | Height | Radius |
| --- | --- | --- |
| Small | `--a-control-height-sm` 32px | `--a-control-radius-sm` 10px |
| Default | `--a-control-height` 40px | `--a-control-radius` 14px |
| Large | `--a-control-height-lg` 48px | `--a-control-radius-lg` 18px |

The type scale runs from `--a-font-size-xs` and `--a-font-size-sm` through `--a-font-size` to `--a-font-size-lg` and `--a-font-size-xl`. The defaults are 12, 13, 14, 16 and 18px. Use `--a-disabled-opacity` for disabled states and `--a-skeleton-shine` for the skeleton highlight.

Use `--a-control-outline` for the edges of unchecked boxes and radio buttons. `--a-control-accent` colors the selected edges, radio dots, slider thumbs and loading indicators.

Use `--a-primary-text` for tinted text on a surface and `--a-primary-fill` for a solid background behind a light label. The same pair is available for `secondary`, `info`, `success`, `warn` and `danger`. Check contrast in both color themes with glass on and off when overriding these tokens.

## Motion

| Token | Default | Usage |
| --- | --- | --- |
| `--anim-duration` | `200ms` | standard transitions |
| `--anim-duration-quick` | `120ms` | hover / press feedback |
| `--anim-duration-slow` | `320ms` | pop-in entrances |
| `--a-ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | springy overshoot for presses and pop-ins |
| `--a-ease-soft` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | gentle ease-out for focus / color changes |

When the system requests reduced motion, the theme sets all three transition durations to `0ms`. Dots, spinners and progress indicators remain visible without continuous animation.

## Elevation

Soft, diffuse, never harsh. Each tier is a two-layer shadow built on the theme's `--shadow-*` alpha colors, so it adapts to dark mode automatically.

| Token | Usage |
| --- | --- |
| `--a-shadow-xs` | inline elements (tags, checkboxes) |
| `--a-shadow-sm` | buttons, raised inputs |
| `--a-shadow-md` | cards, dropdowns, messages |
| `--a-shadow-lg` | overlays, hovering cards |

Colored fills (primary buttons, colored messages) additionally use a same-hue tinted shadow via `color-mix()`, which you get for free when you change the theme colors.

## Focus ring

`--a-focus-ring` (default `0 0 0 3px var(--primary-18)`) is applied on focused inputs and textareas.

## Surface indirection layer

[Liquid glass](#liquid-glass) uses separate tokens for panels and compact controls.

| Token | Default | Meaning |
| --- | --- | --- |
| `--a-surface` | `var(--bg-bright)` | background color for cards, menus and overlays |
| `--a-surface-control` | `var(--bg-bright)` | background color for buttons, tags and compact controls |
| `--a-surface-sheen` | `none` | static reflection gradient on panels |
| `--a-control-sheen` | `none` | static highlight on small controls |
| `--a-surface-input` | `var(--bg-semi-light)` | form field background |
| `--a-surface-border-color` | `transparent` | hairline border around surfaces |
| `--a-surface-backdrop` | `none` | `backdrop-filter` value |
| `--a-surface-highlight` | `0 0 #0000` | inner specular highlight (first box-shadow layer) |

## Menu item states

Menus and lists use these tokens for hover and selection. Glass adds a tinted fill and an inner highlight to selected items.

| Token | Glass behavior |
| --- | --- |
| `--a-item-hover-bg` | translucent white wash on hover |
| `--a-item-selected-bg` | frosted pill background |
| `--a-item-selected-gradient` | static highlight on selected items |
| `--a-item-selected-color` | selected text color |
| `--a-item-selected-text-shadow` | set to `none` under glass |
| `--a-item-selected-highlight` | inset specular rim |
| `--a-item-selected-shadow` | soft drop shadow lifting the pill |

## Liquid glass

Enable glass on the root element.

```html
<html data-anyui-style="glass">
```

To limit glass to a subtree, add a class to the container.

```html
<div class="a-glass">...</div>
```

Large panels use a single backdrop blur with a static reflection. Buttons, fields, step markers and switches use painted highlights without blur. Customize the switch track and thumb with `--a-switch-track` and `--a-switch-thumb`. The theme adjusts secondary text and accent colors for readability on light and dark backgrounds.

Glass panels use opaque fills when users request reduced transparency, increased contrast or forced colors. Browsers without backdrop blur use the same fallback. In long card lists, set `--a-surface-backdrop: none` on the list container to turn off the blur for those cards.

Overlays teleported to `<body>` sit outside a scoped container. Enable glass globally to include them.

## Overriding tokens

Tokens are plain CSS custom properties — override them anywhere after the AnyUI stylesheet:

```css
:root {
  /* chubbier corners and snappier presses */
  --a-radius: 16px;
  --a-radius-xl: 26px;
  --anim-duration-quick: 100ms;
}
```

For SCSS-level theme color customization (which feeds the `--primary-*` / `--shadow-*` colors the tokens build on), see [Theme Customization](./customization.md).
