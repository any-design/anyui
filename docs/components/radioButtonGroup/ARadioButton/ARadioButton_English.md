# ARadioButton

ARadioButton is a single button-style radio, exported alongside ARadioButtonGroup.

## Import

```ts
import { RadioButton } from '@any-design/anyui/vue';
```

Import from `@any-design/anyui/react` or `@any-design/anyui/svelte` in those frameworks. For multiple enabled options with arrow-key navigation, use `RadioButtonGroup`.

## Basic Usage

```vue
<template>
  <div class="demo-row" role="radiogroup" aria-label="Plan">
    <RadioButton label="Personal" :value="0" :selected="plan === 0" @click="plan = $event.value" />
    <RadioButton label="Team" :value="1" disabled />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { RadioButton } from '@any-design/anyui/vue';
const plan = ref();
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | String \| Number | '' | Label shown on the button. |
| `value` | String \| Number | undefined | Value this button represents. |
| `selected` | Boolean | false | Whether the option is selected. |
| `disabled` | Boolean | false | Disabled. |

## Interaction

Press Enter or Space, or click the button to emit a Vue `click` event with a `value` property. React and Svelte pass the value as the second argument of `onClick(event, value)` and also accept the current option value for `selected`. Disabled options skip the tab order and ignore activation.
