# ABreadcrumb

Show where a page sits in a hierarchy. Each item with an href is a native link. The final item identifies the current page.

## Import

```ts
import { Breadcrumb } from '@any-design/anyui/vue';
// React: import { Breadcrumb } from '@any-design/anyui/react';
// Svelte: import { Breadcrumb } from '@any-design/anyui/svelte';
```

## Example

```vue
<template>
  <ABreadcrumb :items="[{ label: 'Components', href: '/components' }, { label: 'Breadcrumb' }]" />
</template>
```

Omit href for a text-only item. An empty array renders no navigation landmark. The trail wraps at narrow widths.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly BreadcrumbItem[]` | [] | Ordered trail of objects with label (string) and optional href (string). |
| `label` | `string` | Breadcrumb | Accessible name of the navigation landmark. |
