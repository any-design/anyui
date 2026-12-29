# ARadioButton

ARadioButton 是单个按钮式单选项，随 ARadioButtonGroup 一起导出。

## 引入

```ts
import { RadioButton } from '@any-design/anyui/vue';
```

React 和 Svelte 分别从 `@any-design/anyui/react` 和 `@any-design/anyui/svelte` 引入。多个可选项需要方向键切换时，使用 `RadioButtonGroup`。

## 基础用法

```vue
<template>
  <div class="demo-row" role="radiogroup" aria-label="套餐">
    <RadioButton label="个人版" :value="0" :selected="plan === 0" @click="plan = $event.value" />
    <RadioButton label="团队版" :value="1" disabled />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { RadioButton } from '@any-design/anyui/vue';
const plan = ref();
</script>
```

## 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | String \| Number | '' | 按钮上显示的标签。 |
| `value` | String \| Number | undefined | 该按钮代表的值。 |
| `selected` | Boolean | false | 当前选项是否选中。 |
| `disabled` | Boolean | false | 禁用。 |

## 交互

按 Enter、空格或点击会触发 Vue 的 `click` 事件，从事件对象的 `value` 取值。React 和 Svelte 的 `onClick(event, value)` 以第二个参数传值，也可以将当前选项值传给 `selected`。禁用的选项跳过 Tab 焦点且不会触发回调。
