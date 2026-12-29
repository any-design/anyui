# ACard

`ACard` is a surface container that groups related content. It renders an optional title header, a body, and an optional footer, and participates in the liquid-glass style when enabled.

## Import

```ts
import { Card } from '@any-design/anyui/vue';
// React:  import { Card } from '@any-design/anyui/react';
// Svelte: import { Card } from '@any-design/anyui/svelte';
```

With the Vue plugin installed (`app.use(AnyUI)`) you can use `<ACard>` directly.

## Basic usage

Use a custom header and footer with an action. The `clean` prop lets the image extend to the card edges.

```vue
<template>
  <ACard :width="320" clean>
    <template #header>
      <strong>Notifications</strong>
    </template>
    <div
      style="height:120px;background:linear-gradient(135deg,var(--primary),var(--info));"
    ></div>
    <template #footer>
      <div style="padding:12px 16px">
        <AButton type="primary" size="small">Save preferences</AButton>
      </div>
    </template>
  </ACard>
</template>
```

Use the `title` prop for a plain header, the `header`/`footer` slots to customize those regions, `link` to render the card as an `<a>`, and `clean` to drop the default body padding.

Without `link`, the card renders a `<div>` and can contain buttons or links. When the entire card is a link, keep other interactive controls outside it.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | String | '' | Header title. |
| `width` | Number \| String | 240 | Card width. |
| `clean` | Boolean | false | Remove default body padding. |
| `link` | String | '' | Turns the card into a link (`<a href>`). |

## Slots

| Slot | Props | Description |
| --- | --- | --- |
| `default` | — | Body. |
| `header` | — | Overrides the title area. |
| `footer` | — | Footer area. |
