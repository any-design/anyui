# ASkeleton

在内容加载时预留空间。可组合文本行、圆形与矩形，使占位布局接近加载完成后的内容。

## 引入

```ts
import { Skeleton } from '@any-design/anyui/vue';
// React: import { Skeleton } from '@any-design/anyui/react';
// Svelte: import { Skeleton } from '@any-design/anyui/svelte';
```

## 示例

```vue
<template>
  <div class="demo-col" style="width: min(15rem, 100%)">
    <ASkeleton shape="circle" />
    <ASkeleton style="width: 60%" />
    <ASkeleton />
  </div>
</template>
```

占位元素仅用于视觉展示。可在正在加载的内容区域设置 aria-busy，替换为真实内容后清除该状态。用户偏好减少动态效果时会关闭微光动画。

## 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `shape` | `'line' \| 'circle' \| 'block'` | 'line' | 占位形状，可用 CSS 宽高匹配内容。 |
| `animated` | `boolean` | true | 系统允许动效时显示微光扫过动画。 |
