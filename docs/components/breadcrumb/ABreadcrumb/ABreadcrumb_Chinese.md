# ABreadcrumb

显示当前页面所在的层级。带有 href 的项使用原生链接，最后一项表示当前页面。

## 引入

```ts
import { Breadcrumb } from '@any-design/anyui/vue';
// React: import { Breadcrumb } from '@any-design/anyui/react';
// Svelte: import { Breadcrumb } from '@any-design/anyui/svelte';
```

## 示例

```vue
<template>
  <ABreadcrumb label="面包屑" :items="[{ label: '组件', href: '/components' }, { label: '面包屑' }]" />
</template>
```

省略 href 可显示纯文本项。空数组不渲染导航区域。窄屏下路径会换行。

## 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `readonly BreadcrumbItem[]` | [] | 按层级排列的对象数组，每项包含 label 字符串和可选的 href 字符串。 |
| `label` | `string` | Breadcrumb | 导航区域的无障碍名称。 |
