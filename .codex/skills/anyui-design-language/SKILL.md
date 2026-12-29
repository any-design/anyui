---
name: anyui-design-language
description: "Apply AnyUI's global design direction to components, docs examples, demos, and website UI. Use when making visual design choices, styling components, choosing colors, radius, motion, shadows, dark mode, liquid glass behavior, icon usage, spacing, typography, or deciding whether a UI feels like AnyUI."
---

# AnyUI Design Language

## Overview

AnyUI's design voice is cute, fresh, and modern. It should feel friendly and tactile, but still useful as a real multi-framework component library.

## Visual Direction

Design toward these traits:

- Rounded controls with soft geometry.
- Bright primary blue with cyan secondary accents.
- Airy spacing and readable component density.
- Soft elevation with diffuse shadows.
- Small springy motion on hover, press, and entrance states.
- Clear focus, disabled, loading, selected, hover, and active states.
- Components as the hero: real controls, real states, and real examples.

Avoid these traits:

- Sharp enterprise gray surfaces.
- Harsh black shadows or heavy borders.
- One-note blue-only screens.
- Decorative visuals that compete with the components.
- Motion that changes layout or feels bouncy for its own sake.

## Token System

Use the shared tokens instead of one-off values:

- Radius: `--a-radius-xs`, `--a-radius-sm`, `--a-radius`, `--a-radius-lg`, `--a-radius-xl`, `--a-radius-full`.
- Motion: `--anim-duration-quick`, `--anim-duration`, `--anim-duration-slow`, `--a-ease-spring`, `--a-ease-soft`.
- Elevation: `--a-shadow-xs`, `--a-shadow-sm`, `--a-shadow-md`, `--a-shadow-lg`.
- Focus: `--a-focus-ring`.
- Surfaces: `--a-surface`, `--a-surface-control`, `--a-surface-input`, `--a-surface-border-color`, `--a-surface-backdrop`, `--a-surface-highlight`.

- Type scale: `--a-font-size-xs` (12), `--a-font-size-sm` (13), `--a-font-size` (14), `--a-font-size-lg` (16), `--a-font-size-xl` (18).
- Control sizing: `--a-control-height-sm|--a-control-height|--a-control-height-lg` (32 / 40 / 48) with `--a-control-radius-sm|--a-control-radius|--a-control-radius-lg` (10 / 14 / 18).
- Disabled fade for compound controls: `--a-disabled-opacity`.

Source token files live under `packages/vue/src/styles/theme/`. Root `styles/` files are build outputs.

## Sizing System

Every component maps onto these steps; avoid one-off values such as 15px text or 42px controls.

- Controls (button, progress button, input, select, input number, autocomplete, segmented control, OTP cells): small / default / large = 32 / 40 / 48px tall, corners 10 / 14 / 18px, text 12 / 14 / 16px. `round` switches to `--a-radius-full`. Borders sit inside the height (`box-sizing: border-box`), so a bordered and a borderless control are the same height.
- Nested elements stay concentric: inner radius = outer radius - inset, for example `calc(var(--a-control-radius) - 5px)`.
- Tags sit one step below controls: 20 / 24 / 28px tall, 12 / 13 / 14px text, rounded by default and a pill with `round`.
- Text: body and control text 14px; secondary text and descriptions 13px; captions, table headers and small controls 12px; card and dialog titles 16px at weight 700; inline titles (alert, toast, accordion, item) 14px at weight 600. Do not change font weight between states, because it shifts layout; show active and selected states with color, fill or an indicator.
- Floating menu rows (select, dropdown menu, popup menu, autocomplete, list menu): 36px tall (8px 12px padding, 20px line height), 10px corners, 2px between rows, inside a 6px-padded surface with 14px corners.
- Surface radius hierarchy: modal-level surfaces such as cards and dialogs use `--a-radius-xl`; framed containers such as tables, list views, accordions, drawers and toasts use `--a-radius-lg`; menus, alerts, messages and scroll areas use `--a-radius`; tooltips and menu rows use `--a-radius-sm`.
- Disabled: filled controls swap to `--bg-disabled` and `--text-disabled`; compound controls fade with `--a-disabled-opacity`. Both use `cursor: not-allowed` and drop hover and press motion.
- Layout: components fill but never exceed their container (`max-width: 100%`, `min-width: 0` on flex children) and stay usable at 390px wide. Prefer wrapping or stacking on narrow screens over horizontal scrolling.
- Text color and font inherit from `body`. Set `color` on a component root or on the text element itself; never rely on a global per-element reset.

## Component Styling

Style components with the `a-*` class namespace and BEM-like structure:

```scss
.a-button {}
.a-button__inner {}
.a-button--primary {}
```

Prefer these patterns:

- Surface backgrounds read from `--a-surface*` tokens.
- Primary and status states use theme colors, alpha tokens, and `color-mix()`.
- Press states use slight `scale()` or `translateY()` transforms.
- Hover states lift subtly and brighten only when it improves feedback.
- `:focus-visible` uses `--a-focus-ring`.
- Disabled states remove hover and active transforms.
- Loading states block interaction and preserve layout.

Do not bake theme decisions into a single component unless the value is component-specific and has a documented fallback.

## Liquid Glass

Liquid glass is optional and should compose through surface tokens.

Enable globally:

```html
<html data-anyui-style="glass">
```

Enable on a subtree:

```html
<div class="a-glass">...</div>
```

Rules for glass:

- Large surfaces may use translucent fills, blur, subtle borders, and specular highlights.
- Small controls should stay crisp; avoid animated blurred regions on buttons and compact controls.
- Teleported floating elements need global glass mode because scoped `.a-glass` does not reach `body`.
- Glass must work in both light and dark themes.

## Dark Mode

Dark mode uses `html[theme="dark"]` by default. Keep dark UI luminous rather than black:

- Use deeper ambient shadows plus faint light hairlines.
- Preserve primary color clarity.
- Make text contrast explicit.
- Check glass surfaces against dark backgrounds.

## Website and Demo Aesthetic

The website should sell the component library by showing the component library.

- Use real AnyUI controls in hero and demo sections.
- Keep copy short, concrete, and bilingual where needed.
- Favor compact, scannable docs and playground layouts.
- Use Iconify icons when an icon helps identify an action or state.
- Avoid generic landing-page filler, oversized decorative cards, and abstract illustrations.

## Quality Bar

Before finishing visual work, inspect:

- default, hover, active, disabled, focus, loading, selected, and error states;
- small, default, and large sizes when supported;
- light and dark themes;
- solid and liquid glass styles;
- responsive behavior in docs and testground panels;
- text overflow inside buttons, tabs, tags, cards, and menu items;
- side-by-side alignment: a button, input, select and segmented control of the same size share one height and corner radius;
- keyboard access: every interactive control is reachable with Tab, shows `--a-focus-ring` on `:focus-visible`, and radio-style groups use one tab stop with arrow keys;
- no horizontal overflow at 390px and 1500px widths, and identical metrics across the Vue, React and Svelte panels.
