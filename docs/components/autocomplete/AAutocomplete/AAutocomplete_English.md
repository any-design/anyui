# AAutocomplete

Enter free text or choose a suggestion from a local list or an asynchronous source.

## Import

```ts
import { Autocomplete } from '@any-design/anyui/vue';
// React: import { Autocomplete } from '@any-design/anyui/react';
// Svelte: import { Autocomplete } from '@any-design/anyui/svelte';
```

## Example

```vue
<template>
  <label for="city">City</label>
  <AAutocomplete id="city" name="city" v-model="city" :options="cities" />
</template>

<script setup>
import { ref } from 'vue';
const city = ref('');
const cities = ['Berlin', 'Boston', 'Singapore'];
</script>
```

Arrow Down and Arrow Up highlight suggestions. Enter accepts the highlighted option, Escape dismisses the list, and Tab keeps the text and moves focus. Search waits for IME composition to finish.

## Props

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `modelValue` | `string` | Empty string | Editable text. |
| `options` | `readonly string[]` | Empty list | Local case-insensitive substring matches. |
| `fetchSuggestions` | `(query, signal) => Promise<readonly string[]>` | — | Asynchronous provider. Results are displayed in the order returned. |
| `minLength` | `number` | `0` | Minimum query length to show suggestions. |
| `disabled`, `readonly` | `boolean` | `false` | Disable editing and close the list. |
| `suggestionsLabel` | `string` | `Suggestions` | Accessible list name. |
| `loadingText`, `emptyText`, `errorText` | `string` | `Loading…`, `No suggestions`, `Unable to load suggestions` | Localized status messages. |

Pass the provider’s second argument to `fetch` as its `signal`. Editing, closing and unmounting cancel the previous request. Late responses are ignored even if the provider continues running.

## Events

Editing emits `update:modelValue`. Choosing a suggestion emits `select`. Selection or blur emits `change` when the text has changed. React and Svelte use `onUpdateModelValue`, `onSelect`, `onChange` and `onBlur`. Svelte also supports `bind:modelValue`.
