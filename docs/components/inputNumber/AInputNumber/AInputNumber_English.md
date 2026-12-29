# AInputNumber

Enter an exact number or adjust it with the step buttons.

## Import

```ts
import { InputNumber } from '@any-design/anyui/vue';
// React: import { InputNumber } from '@any-design/anyui/react';
// Svelte: import { InputNumber } from '@any-design/anyui/svelte';
```

## Example

```vue
<template>
  <label for="quantity">Quantity</label>
  <AInputNumber id="quantity" name="quantity" v-model="quantity" :min="0" :max="10" :step="0.1" />
</template>

<script setup>
import { ref } from 'vue';
const quantity = ref(0.2);
</script>
```

Enter or blur commits a typed number. Out-of-range values clamp to the nearest bound. Clearing commits `null`, and an incomplete number restores the last committed value. Arrow Up, Arrow Down and the step buttons apply immediately. Typed values can use finer precision than the step.

## Props

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `modelValue` | `number \| null` | `null` | Committed value. |
| `min`, `max` | `number` | Unbounded | Inclusive limits for committing and stepping. |
| `step` | `number` | `1` | Positive increment for arrows and buttons. |
| `disabled`, `readonly` | `boolean` | `false` | Disable the field or keep it focusable for reading. |
| `decreaseLabel`, `increaseLabel` | `string` | `Decrease`, `Increase` | Accessible button names. |

## Events

A changed committed value emits `update:modelValue` and `change`. Leaving the field emits `blur`. React uses `onUpdateModelValue`, `onChange` and `onBlur`. Svelte supports these callbacks and `bind:modelValue`.
