# ABadge

用数字展示未读数量，或用圆点标记状态。把关联控件放入默认插槽，角标会出现在它的上角。

## 引入

```ts
import { Badge } from '@any-design/anyui/vue';
// React: import { Badge } from '@any-design/anyui/react';
// Svelte: import { Badge } from '@any-design/anyui/svelte';
```

## 示例

```vue
<template>
  <ABadge :count="128" label="128 条未读消息"><AButton>收件箱</AButton></ABadge>
</template>
```

不传入子内容时，角标在行内显示。有状态含义的圆点应提供本地化说明，仅有图标的操作按钮也应有自己的无障碍名称。

## 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `count` | `number` | — | 非负计数。省略后仅圆点模式显示标记。 |
| `max` | `number` | 99 | 显示上限。超过上限显示上限数字和加号。 |
| `showZero` | `boolean` | false | 显示零计数。 |
| `dot` | `boolean` | false | 用圆点代替计数。 |
| `label` | `string` | — | 读屏说明，数字模式默认读出完整计数。 |
