# ASwitch

`ASwitch` is a compact boolean toggle for enabling or disabling a setting. Bind it with `v-model` and listen for `change` when you need to react to user interaction.

## Import

```ts
import { Switch } from '@any-design/anyui/vue';
// React:  import { Switch } from '@any-design/anyui/react';
// Svelte: import { Switch } from '@any-design/anyui/svelte';
```

## Basic usage

Use `aria-label` or `aria-labelledby` to match the accessible name to the visible label. Tab to a switch and press Space or Enter to toggle it. The thumb position also conveys the state.

```vue
<template>
  <div style="width:260px;max-width:100%">
    <div style="display:flex;align-items:center;justify-content:space-between;min-height:44px">
      <span>Notifications</span>
      <ASwitch v-model="enabled" aria-label="Notifications" />
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;min-height:44px">
      <span>Weekly digest</span>
      <ASwitch v-model="digest" aria-label="Weekly digest" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
const enabled = ref(true);
const digest = ref(false);
</script>
```

## Examples

### Disabled

Use `disabled` for settings managed by an administrator.

```vue
<template>
  <div style="width:260px;max-width:100%">
    <div style="display:flex;align-items:center;justify-content:space-between;min-height:44px">
      <span>Cloud backup</span>
      <ASwitch :model-value="true" disabled aria-label="Cloud backup" />
    </div>
  </div>
</template>
```

In [liquid glass](/docs/tokens#liquid-glass), static highlights define the track and thumb. On touch screens the target is 44 × 44px. Allow at least 44px between the centers of stacked switches.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` | Boolean | false | Checked state (`v-model`). |
| `disabled` | Boolean | false | Prevents interaction. |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:modelValue` | Boolean | Emitted when the value changes. |
| `change` | Boolean | Emitted after user interaction changes the value. |
