# ABadge

Display an unread count or status dot. Wrap the related control in the default slot to attach the badge to its corner.

## Import

```ts
import { Badge } from '@any-design/anyui/vue';
// React: import { Badge } from '@any-design/anyui/react';
// Svelte: import { Badge } from '@any-design/anyui/svelte';
```

## Example

```vue
<template>
  <ABadge :count="128" label="128 unread messages"><AButton>Inbox</AButton></ABadge>
</template>
```

Without a child the badge is inline. Give a meaningful dot a localized label, and give an icon-only action its own accessible name.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | — | Nonnegative count. Without a count, only dot mode shows a mark. |
| `max` | `number` | 99 | Display limit. Larger counts show the limit followed by +. |
| `showZero` | `boolean` | false | Show a count of zero. |
| `dot` | `boolean` | false | Show a dot in place of the count. |
| `label` | `string` | — | Accessible description. The numeric default reads the full count. |
