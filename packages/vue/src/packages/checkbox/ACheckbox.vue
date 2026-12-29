<template>
  <div
    :class="{
      'a-checkbox': true,
      'a-checkbox--checked': checked,
      'a-checkbox--has-label': hasLabel,
    }"
    role="checkbox"
    tabindex="0"
    v-bind="controlAttrs()"
    @focusout="notifyBlur"
    :aria-checked="checked"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <div class="a-checkbox-checker">
      <transition :name="iconTransition">
        <Icon v-show="checked" class="a-checkbox-checker__icon" :icon="checkIcon" />
      </transition>
    </div>
    <div v-if="hasLabel" class="a-checkbox-label">
      <template v-if="labelText">{{ labelText }}</template>
      <slot v-else></slot>
    </div>
  </div>
</template>

<script lang="ts">
import { useControlField } from '../formItem/useFieldEvents';
import type { IconifyIcon } from '@iconify/vue';
import { Icon } from '@iconify/vue';
import type { PropType } from 'vue';
import { computed, defineComponent, inject, ref, watch } from 'vue';

import { activateOnKey } from '../../../../svelte/src/internal/a11y.js';

export default defineComponent({
  name: 'ACheckbox',
  components: {
    Icon,
  },
  props: {
    // a label text after the checkbox.
    label: {
      type: [String, Number],
      default: '',
    },
    // the icon which will showed when the checkbox is checked.
    checkIcon: {
      type: [String, Object] as PropType<string | IconifyIcon>,
      default: 'si-glyph:checked',
    },
    // the value which will be bound to this component.
    modelValue: {
      type: Boolean,
      default: false,
    },
    // the class name of icon for transition, defaultValue is 'a-trans-check-icon'.
    iconTransition: {
      type: String,
      default: 'a-trans-check-icon',
    },
  },
  emits: ['change', 'update:modelValue'],
  setup(props, { emit, slots }) {
    const checked = ref(props.modelValue);
    const control = useControlField(() => {
      checked.value = false;
      emit('update:modelValue', false);
    }, inject('anyui-checkbox-in-group', false));
    const labelText = computed(() => (props.label === undefined || props.label === null ? '' : `${props.label}`));
    const hasLabel = computed(() => Boolean(labelText.value || slots.default));

    watch(
      () => props.modelValue,
      (value) => {
        checked.value = value;
      },
    );

    const handleClick = () => {
      checked.value = !checked.value;
      // will be emitted when value changed, it will update the value in parent.
      emit('update:modelValue', checked.value);
      // will be emitted when value changed, with the new value.
      emit('change', checked.value);
      control.notifyChange();
    };

    const handleKeydown = (event: KeyboardEvent) => activateOnKey(event, handleClick);

    return {
      ...control,
      checked,
      hasLabel,
      labelText,
      handleClick,
      handleKeydown,
    };
  },
});
</script>

<style lang="scss">
.a-checkbox {
  display: inline-flex;
  min-height: 24px;
  min-width: 24px;
  align-items: center;
  cursor: pointer;
  position: relative;

  &-checker {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    border: 1px solid var(--a-control-outline, var(--border));
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg-light);
    box-shadow: var(--a-shadow-xs, 0px 2px 8px var(--shadow-5));
    border-radius: var(--a-radius-xs, 6px);
    box-sizing: border-box;
    position: relative;
    transition:
      transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease),
      border-color var(--anim-duration-quick, 120ms) ease,
      background-color var(--anim-duration-quick, 120ms) ease,
      box-shadow var(--anim-duration-quick, 120ms) ease;

    &__icon {
      width: 14px;
      display: block;
      color: var(--text-btn, #fff);
      position: absolute;
      top: 1px;
      left: 2px;
    }
  }
}

.a-checkbox-label {
  overflow-wrap: anywhere;
  font-size: var(--a-font-size, 14px);
  line-height: 20px;
}

.a-checkbox--has-label {
  .a-checkbox-checker {
    margin-inline-end: 10px;
  }
}

.a-checkbox:hover {
  .a-checkbox-checker {
    border-color: var(--a-control-accent, var(--primary));
    transform: scale(1.08);
  }
}

.a-checkbox:active {
  .a-checkbox-checker {
    transform: scale(0.92);
  }
}

.a-checkbox--checked {
  .a-checkbox-checker {
    border-color: var(--a-control-accent, var(--primary));
    background-color: var(--primary);
    box-shadow: 0 2px 8px -2px color-mix(in srgb, var(--primary) 50%, transparent);
  }
}

.a-checkbox:focus-visible {
  outline: none;

  .a-checkbox-checker {
    border-color: var(--a-control-accent, var(--primary));
    outline: 2px solid var(--a-primary-text, var(--primary));
    outline-offset: 2px;
    box-shadow:
      var(--a-focus-ring, 0 0 0 3px var(--primary-18)),
      var(--a-shadow-xs, 0px 2px 8px var(--shadow-5));
  }
}

.a-trans-check-icon-enter-active {
  transition: all var(--anim-duration, 200ms) var(--a-ease-spring, ease-out);
}

.a-trans-check-icon-leave-active {
  transition: all var(--anim-duration-quick, 100ms) ease-out;
}

.a-trans-check-icon-enter-to {
  opacity: 1;
  transform: scale(1);
}

.a-trans-check-icon-enter-from,
.a-trans-check-icon-leave-to {
  opacity: 0;
  transform: scale(0);
}
</style>
