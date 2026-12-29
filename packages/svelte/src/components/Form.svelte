<script lang="ts">
  import { setContext } from 'svelte';
  import { writable } from 'svelte/store';
  import { createValidation, normalizeRules } from '../internal/validation.js';
  import type { FormRuleItem } from '../types';
  let {
    modelValue = {} as Record<string, unknown>,
    rules = {} as Record<string, FormRuleItem[]>,
    layout = 'default',
    labelWidth = '20%' as string | number,
    class: className = '',
    children = undefined,
  } = $props();
  const validation = writable<Record<string, { isValid: boolean; message: string }>>({});
  const clearSignals = writable<Record<string, number>>({});
  const clearAllSignal = writable(0);
  const normalizedRules = $derived(normalizeRules(rules));
  const validator = createValidation((updates) => {
    validation.update((current) => ({ ...current, ...updates }));
  });
  const context = {
    get modelValue() {
      return modelValue;
    },
    get rules() {
      return normalizedRules;
    },
    get labelWidth() {
      return labelWidth;
    },
    validation,
    clearSignals,
    clearAllSignal,
    validateField,
    clearField,
  };
  setContext('anyui-form', context);
  export function validate() {
    return validator.validate(modelValue, normalizedRules);
  }
  export function validateField(field: string) {
    return validator.validate(modelValue, normalizedRules, field);
  }
  export async function clearField(field: string) {
    clearSignals.update((current) => ({ ...current, [field]: (current[field] ?? 0) + 1 }));
    await clearValidation(field);
  }
  export async function clearFields() {
    clearAllSignal.update((current) => current + 1);
    await clearValidation();
  }
  export async function clearValidation(field?: string) {
    validator.clear(normalizedRules, field);
  }
</script>

<div class="a-form {layout === 'inline' ? 'a-form--inline' : ''} {className}">
  {@render children?.()}
</div>
