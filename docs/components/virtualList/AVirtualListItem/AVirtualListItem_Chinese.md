# AVirtualListItem

`AVirtualList` 用 `AVirtualListItem` 包裹每个可见行并测量行高。自定义列表行时，直接使用列表的默认插槽即可，无需在插槽中再包一层行组件。

## 独立使用

```vue
<script setup>
import { VirtualListItem } from '@any-design/anyui/vue';
</script>

<template>
  <VirtualListItem>项目笔记</VirtualListItem>
</template>
```

React 和 Svelte 分别从 `@any-design/anyui/react` 和 `@any-design/anyui/svelte` 导出 `VirtualListItem`。将行内容作为子元素传入。

## 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `item` | Object | undefined | 列表提供的行对象。`id` 和 `__listIndex` 分别对应容器的 `data-id` 和 `data-index`。独立使用时可省略。 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| `default` | — | 行内容。 |
