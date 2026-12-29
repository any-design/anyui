<template>
  <div
    ref="button"
    :class="{
      'a-radio-button': true,
      'a-radio-button--selected': selected,
      'a-radio-button--disabled': disabled,
    }"
    role="radio"
    :tabindex="disabled ? -1 : 0"
    :aria-disabled="disabled || undefined"
    :aria-checked="selected"
    @click="handleClicked"
    @keydown="handleKeydown"
  >
    <slot>{{ labelText }}</slot>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue';
import { computed, defineComponent, ref } from 'vue';

import type { ARadioGroupItem } from '../radioGroup/types';

import { activateOnKey, radioButtonPosition } from '../../../../svelte/src/internal/a11y.js';

export default defineComponent({
  name: 'ARadioButton',
  props: {
    label: [String, Number],
    value: [String, Number],
    disabled: Boolean,
    // The group also passes its normalized option through the legacy item prop.
    item: {
      type: Object as PropType<ARadioGroupItem>,
    },
    // if this button has been selected
    selected: {
      type: Boolean,
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const button = ref<HTMLElement | undefined>();

    const optionValue = computed(() => props.item?.value ?? props.value);
    const labelText = computed(() => props.item?.label ?? props.label ?? optionValue.value ?? '');
    const handleClicked = () => {
      if (props.disabled) return;
      emit('click', { value: optionValue.value, position: radioButtonPosition(button.value) });
    };

    const handleKeydown = (event: KeyboardEvent) => activateOnKey(event, handleClicked);

    return {
      handleClicked,
      handleKeydown,
      button,
      labelText,
    };
  },
});
</script>

<style lang="scss">
.a-radio-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: var(--a-control-height, 40px);
  padding: 0 18px;
  box-sizing: border-box;
  color: var(--text-secondary);
  font-size: var(--a-font-size, 14px);
  font-weight: 600;
  letter-spacing: 0.05rem;
  line-height: 1;
  z-index: 5;
  cursor: pointer;
  white-space: nowrap;
  border-radius: var(--a-radio-button-radius, var(--a-radius-xs, 6px));
  transition: color var(--anim-duration, 200ms) var(--a-ease-soft, ease),
    box-shadow var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease),
    transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease);
}
.a-radio-button:where(:not(.a-radio-button-group__buttons > *)) {
  border: 1px solid var(--a-surface-border-color, var(--line));
  border-radius: var(--a-control-radius, 14px);
  background-color: var(--a-surface-control, var(--bg-bright));
}
.a-radio-button:focus-visible {
  outline: none;
  box-shadow: var(--a-focus-ring, 0 0 0 3px var(--primary-18));
}
.a-radio-button:hover:not(.a-radio-button--selected, .a-radio-button--disabled) {
  color: var(--a-primary-text, var(--primary));
}
.a-radio-button:active:not(.a-radio-button--selected, .a-radio-button--disabled) {
  transform: scale(0.96);
}
.a-radio-button--selected {
  color: var(--text-btn);
  background-color: var(--a-primary-fill, var(--primary));
  cursor: default;
}
.a-radio-button--disabled {
  cursor: not-allowed;

  &:not(.a-radio-button--selected) {
    color: var(--text-disabled);
    background-color: var(--bg-disabled);
  }
  &.a-radio-button--selected {
    background-color: color-mix(in srgb, var(--a-primary-fill, var(--primary)) 42%, #415370);
  }
}
</style>
