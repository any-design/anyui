# ASkeleton

Reserve space while content loads. Combine line, circle and block shapes to match the final layout.

## Import

```ts
import { Skeleton } from '@any-design/anyui/vue';
// React: import { Skeleton } from '@any-design/anyui/react';
// Svelte: import { Skeleton } from '@any-design/anyui/svelte';
```

## Example

```vue
<template>
  <div class="demo-col" style="width: min(15rem, 100%)">
    <ASkeleton shape="circle" />
    <ASkeleton style="width: 60%" />
    <ASkeleton />
  </div>
</template>
```

The placeholder is decorative and hidden from assistive technology. Set aria-busy on the region being loaded and clear it when the real content replaces the placeholder. Reduced motion preferences disable the shimmer.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `shape` | `'line' \| 'circle' \| 'block'` | 'line' | Placeholder geometry. Use CSS width and height to match your content. |
| `animated` | `boolean` | true | Shimmer when the system allows motion. |
