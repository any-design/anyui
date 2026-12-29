# AInputNumber

输入精确数值，或通过加减按钮按固定步长调整。

## 导入

```ts
import { InputNumber } from '@any-design/anyui/vue';
// React: import { InputNumber } from '@any-design/anyui/react';
// Svelte: import { InputNumber } from '@any-design/anyui/svelte';
```

## 示例

```vue
<template>
  <label for="quantity">数量</label>
  <AInputNumber id="quantity" name="quantity" v-model="quantity" :min="0" :max="10" :step="0.1" decrease-label="减少" increase-label="增加" />
</template>

<script setup>
import { ref } from 'vue';
const quantity = ref(0.2);
</script>
```

按 Enter 或移出焦点会提交键入的数值。超出范围时取最近边界，清空后提交 `null`，无法解析的输入会恢复上次提交值。上下方向键和加减按钮立即步进，手动输入可以保留更细的小数位。

## 属性

| 属性 | 类型 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `modelValue` | `number \| null` | `null` | 已提交数值。 |
| `min`、`max` | `number` | 无边界 | 限制提交值和按钮可用范围。 |
| `step` | `number` | `1` | 按钮和上下键的正步长。 |
| `disabled`、`readonly` | `boolean` | `false` | 禁用控件或保留只读焦点。 |
| `decreaseLabel`、`increaseLabel` | `string` | `Decrease`、`Increase` | 两个按钮的无障碍名称。 |

## 事件

提交值发生变化时发出 `update:modelValue` 和 `change`，失焦时发出 `blur`。React 使用 `onUpdateModelValue`、`onChange` 和 `onBlur`。Svelte 支持相同回调和 `bind:modelValue`。
