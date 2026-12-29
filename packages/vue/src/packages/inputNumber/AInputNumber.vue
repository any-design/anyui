<template>
  <div :style="$attrs.style as StyleValue" class="a-input a-input-number" :class="[$attrs.class, { 'a-input--disabled': disabled }]">
    <input
      ref="input"
      v-bind="fieldAttrs()"
      class="a-input__inner"
      type="number"
      inputmode="decimal"
      step="any"
      :value="raw"
      :min="min"
      :max="max"
      :disabled="disabled"
      :readonly="readonly"
      @input="readDraft"
      @keydown="keydown"
      @blur="blur"
    />
    <div class="a-input-number__buttons">
      <button
        type="button"
        tabindex="-1"
        :aria-label="decreaseLabel"
        :disabled="disabled || readonly || (min != null && draft <= min)"
        @mousedown.prevent
        @click="adjust(-1)"
      >
        −
      </button>
      <button
        type="button"
        tabindex="-1"
        :aria-label="increaseLabel"
        :disabled="disabled || readonly || (max != null && draft >= max)"
        @mousedown.prevent
        @click="adjust(1)"
      >
        +
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StyleValue } from 'vue';
import { ref, watch } from 'vue';
import { createNumberField } from '../../../../svelte/src/internal/inputNumber.js';
import { useFieldAttrs, useFieldEvents } from '../formItem/useFieldEvents';

defineOptions({ name: 'AInputNumber', inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    modelValue?: number | null;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    readonly?: boolean;
    decreaseLabel?: string;
    increaseLabel?: string;
  }>(),
  { decreaseLabel: 'Decrease', increaseLabel: 'Increase' },
);
const emit = defineEmits<{
  'update:modelValue': [value: number | null];
  change: [value: number | null];
  blur: [event: FocusEvent];
}>();
const input = ref<HTMLInputElement>();
const raw = ref(String(props.modelValue ?? ''));
function readDraft() {
  raw.value = input.value?.value ?? '';
  draft.value = input.value?.valueAsNumber ?? NaN;
}
const draft = ref(props.modelValue ?? NaN);
const field = createNumberField(props.modelValue);
const fieldAttrs = useFieldAttrs();
const form = useFieldEvents(() => {
  field.sync(input.value, null);
  update(null, false);
});
function update(value: number | null, validate = true) {
  raw.value = String(value ?? '');
  draft.value = value ?? NaN;
  emit('update:modelValue', value);
  emit('change', value);
  if (validate) form?.emit('change');
}
function adjust(direction: number) {
  input.value?.focus();
  field.commit(input.value, props.step, update, direction);
  readDraft();
}
function keydown(event: KeyboardEvent) {
  if (field.keydown(event, props.step, update)) readDraft();
}
function blur(event: FocusEvent) {
  field.commit(input.value, props.step, update);
  readDraft();
  emit('blur', event);
  form?.emit('blur');
}
watch(
  () => props.modelValue,
  (value) => {
    field.sync(input.value, value);
    raw.value = String(value ?? '');
    draft.value = value ?? NaN;
  },
);
</script>

<style lang="scss">
.a-input-number {
  min-width: 0;
  .a-input__inner {
    height: 100%;
    padding-inline-end: 4.75rem;
    appearance: textfield;
    font-variant-numeric: tabular-nums;
  }
  // matches AInput's readonly surface
  .a-input__inner:read-only:not(:disabled) {
    background: var(--bg-readonly);
  }
  input::-webkit-inner-spin-button,
  input::-webkit-outer-spin-button {
    appearance: none;
    margin: 0;
  }
  &__buttons {
    position: absolute;
    inset-block: 5px;
    inset-inline-end: 5px;
    display: flex;
    gap: 3px;
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.875rem;
      padding: 0;
      border: 0;
      // concentric with the field: outer radius minus the 5px inset
      border-radius: calc(var(--a-control-radius, 14px) - 5px);
      color: var(--a-primary-text, var(--primary));
      background: var(--primary-8, var(--bg-semi-light));
      font: inherit;
      font-size: 1.125rem;
      font-weight: 600;
      line-height: 1;
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out),
        color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out),
        transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease-out);
      &:hover:enabled {
        background: var(--primary-12);
      }
      &:active:enabled {
        background: var(--primary-18, var(--primary-12));
        transform: scale(0.9);
      }
      &:focus-visible {
        outline: none;
        box-shadow: var(--a-focus-ring, 0 0 0 3px var(--primary-18));
      }
      &:disabled {
        color: var(--text-disabled);
        background: transparent;
        cursor: not-allowed;
      }
    }
  }
}
@media (pointer: coarse) {
  .a-input.a-input-number {
    height: max(48px, var(--comp-height--default));
    .a-input__inner {
      padding-inline-end: 6.5rem;
      font-size: 1rem;
    }
    .a-input-number__buttons {
      inset-block: 0;
      inset-inline-end: 0;
      gap: 0;
      button {
        width: 3rem;
        border-radius: var(--a-control-radius, 14px);
        background: transparent;
      }
    }
  }
}
</style>
