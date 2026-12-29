# ASwitch

`ASwitch` 是紧凑的布尔开关，用于启用或关闭某个设置。通过 `v-model` 绑定状态，需要响应用户操作时监听 `change`。

## 引入

```ts
import { Switch } from '@any-design/anyui/vue';
// React:  import { Switch } from '@any-design/anyui/react';
// Svelte: import { Switch } from '@any-design/anyui/svelte';
```

## 基础用法

用 `aria-label` 或 `aria-labelledby` 提供与可见标签一致的名称。用 Tab 聚焦，按空格或 Enter 切换。滑块位置也能表示开关状态。

```vue
<template>
  <div style="width:260px;max-width:100%">
    <div style="display:flex;align-items:center;justify-content:space-between;min-height:44px">
      <span>通知</span>
      <ASwitch v-model="enabled" aria-label="通知" />
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;min-height:44px">
      <span>每周摘要</span>
      <ASwitch v-model="digest" aria-label="每周摘要" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
const enabled = ref(true);
const digest = ref(false);
</script>
```

## 示例

### 禁用

使用 `disabled` 展示由管理员固定的设置。

```vue
<template>
  <div style="width:260px;max-width:100%">
    <div style="display:flex;align-items:center;justify-content:space-between;min-height:44px">
      <span>云端备份</span>
      <ASwitch :model-value="true" disabled aria-label="云端备份" />
    </div>
  </div>
</template>
```

开启[液态玻璃](/docs/tokens#liquid-glass)后，轨道和滑块使用静态高光。触屏上的点按区域为 44 × 44px，建议为上下相邻的开关预留至少 44px 行高。

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` | Boolean | false | 选中状态（`v-model`）。 |
| `disabled` | Boolean | false | 禁止交互。 |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:modelValue` | Boolean | 值变化时触发。 |
| `change` | Boolean | 用户操作改变值后触发。 |
