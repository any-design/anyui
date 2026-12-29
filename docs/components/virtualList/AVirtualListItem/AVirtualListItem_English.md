# AVirtualListItem

`AVirtualList` wraps each visible row in `AVirtualListItem` to measure its height. Use the list’s default slot to customize row content. Adding a second wrapper inside that slot is unnecessary.

## Standalone row

```vue
<script setup>
import { VirtualListItem } from '@any-design/anyui/vue';
</script>

<template>
  <VirtualListItem>Project notes</VirtualListItem>
</template>
```

React and Svelte export `VirtualListItem` from `@any-design/anyui/react` and `@any-design/anyui/svelte`. Pass the row content as children.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | Object | undefined | The measured row supplied by the list. Its `id` and `__listIndex` set the wrapper’s `data-id` and `data-index`. Omit it for standalone content. |

## Slots

| Slot | Props | Description |
| --- | --- | --- |
| `default` | — | Row content. |
