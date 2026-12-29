# AAutocomplete

允许自由输入文本，也可从本地或异步建议中选择。

## 导入

```ts
import { Autocomplete } from '@any-design/anyui/vue';
// React: import { Autocomplete } from '@any-design/anyui/react';
// Svelte: import { Autocomplete } from '@any-design/anyui/svelte';
```

## 示例

```vue
<template>
  <label for="city">城市</label>
  <AAutocomplete id="city" name="city" v-model="city" :options="cities" suggestions-label="建议" empty-text="没有匹配的城市" />
</template>

<script setup>
import { ref } from 'vue';
const city = ref('');
const cities = ['北京', '上海', '南京'];
</script>
```

上下方向键移动高亮项，Enter 选择，Escape 收起建议，Tab 保留文本并移到下一项。使用输入法组字时，会等候选字确认后再检索。

## 属性

| 属性 | 类型 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `modelValue` | `string` | 空字符串 | 输入框文本。 |
| `options` | `readonly string[]` | 空列表 | 本地建议，按子串匹配，忽略大小写。 |
| `fetchSuggestions` | `(query, signal) => Promise<readonly string[]>` | — | 异步模式。直接展示返回结果，保留顺序。 |
| `minLength` | `number` | `0` | 打开建议所需的最少字符数。 |
| `disabled`、`readonly` | `boolean` | `false` | 禁用或只读，均收起列表。 |
| `suggestionsLabel` | `string` | `Suggestions` | 列表的无障碍名称。 |
| `loadingText`、`emptyText`、`errorText` | `string` | `Loading…`、`No suggestions`、`Unable to load suggestions` | 自定义状态文案。 |

将 `fetchSuggestions` 的第二个参数传给 `fetch` 的 `signal`。再次输入、关闭或卸载时会取消旧请求。旧请求即使继续返回，也不会覆盖当前建议。

## 事件

编辑文本时发出 `update:modelValue`。选择建议时发出 `select`，选中或失焦时若文本有变化则发出 `change`。React 和 Svelte 使用 `onUpdateModelValue`、`onSelect`、`onChange` 和 `onBlur`。Svelte 也支持 `bind:modelValue`。
