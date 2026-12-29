<template>
  <span
    :class="{
      'a-switch': true,
      'a-switch--checked': checked,
      'a-switch--disabled': disabled,
    }"
    role="switch"
    :tabindex="disabled ? -1 : 0"
    v-bind="controlAttrs()"
    @focusout="notifyBlur"
    :aria-checked="checked"
    :aria-disabled="disabled"
    @click="handleClick"
    @keydown="handleKeydown"
  ></span>
</template>

<script lang="ts">
import { useControlField } from '../formItem/useFieldEvents';
import { defineComponent, ref, watch } from 'vue';

export default defineComponent({
  name: 'ASwitch',
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['change', 'update:modelValue'],
  setup(props, { emit }) {
    const checked = ref(props.modelValue);
    const control = useControlField(() => {
      checked.value = false;
      emit('update:modelValue', false);
    });

    watch(
      () => props.modelValue,
      () => {
        checked.value = props.modelValue;
      },
    );

    const update = () => {
      if (props.disabled) {
        return;
      }
      checked.value = !checked.value;
      emit('update:modelValue', checked.value);
      emit('change', checked.value);
      control.notifyChange();
    };

    const handleClick = () => {
      update();
    };

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) update();
      }
    };

    return {
      ...control,
      checked,
      handleClick,
      handleKeydown,
    };
  },
});
</script>

<style lang="scss">
.a-switch {
  --a-switch-stretch: 1;
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  box-sizing: border-box;
  width: 42px;
  height: 24px;
  padding: 2px;
  border-radius: var(--a-radius-full, 999px);
  background-color: var(--a-switch-track, var(--border));
  background-image: var(--a-switch-track-sheen, none);
  box-shadow:
    var(--a-switch-track-shadow, inset 0 1px 3px rgb(0 18 42 / 18%)),
    var(--a-switch-lift, 0 0 #0000);
  cursor: pointer;
  vertical-align: middle;
  touch-action: manipulation;
  user-select: none;

  // Cross-fade the painted track. Interpolating its background color
  // repaints the reflections and recalculates styles on every frame.
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-color: color-mix(in srgb, var(--primary) 94%, #003165);
    background-image: var(--a-switch-track-sheen, none);
    box-shadow: var(--a-switch-track-shadow, inset 0 1px 3px rgb(0 18 42 / 18%));
    opacity: 0;
    transition: opacity var(--anim-duration-quick, 120ms) ease;
  }

  &::after {
    content: '';
    display: block;
    width: 20px;
    height: 20px;
    border-radius: inherit;
    background-color: var(--a-switch-thumb, #fff);
    background-image: var(--a-switch-thumb-sheen, none);
    box-shadow: var(--a-switch-thumb-shadow, 0 1px 3px rgb(0 18 42 / 28%));
    transform: translateX(0) scaleX(var(--a-switch-stretch));
    transition: transform var(--anim-duration, 200ms) cubic-bezier(0.28, 1.25, 0.56, 1);
  }

  &--checked::before {
    opacity: 1;
  }

  &--checked::after {
    transform: translateX(calc(18px * var(--a-inline-sign, 1))) scaleX(var(--a-switch-stretch));
  }

  &:focus-visible {
    outline: 2px solid var(--a-primary-text, var(--primary));
    outline-offset: 3px;
  }

  &:not(.a-switch--disabled):active {
    --a-switch-stretch: 1.16;
  }

  &--disabled {
    cursor: not-allowed;
    opacity: var(--a-disabled-opacity, 0.64);
  }

  @media (hover: hover) {
    &:not(.a-switch--disabled):hover:not(:active) {
      --a-switch-stretch: 1.06;
    }
  }

  // Keep the visible track aligned with inline text while enlarging the tap area.
  @media (pointer: coarse) {
    &::before {
      inset: -10px -1px;
      border: solid transparent;
      border-width: 10px 1px;
      border-radius: 13px / 22px;
      background-origin: padding-box;
      background-clip: padding-box;
    }
  }

  @media (forced-colors: active) {
    background: Canvas;
    outline: 1px solid ButtonText;
    box-shadow: none;

    &::before {
      background: none;
      border-color: transparent;
      box-shadow: none;
      forced-color-adjust: none;
    }

    &::after {
      forced-color-adjust: none;
      background: ButtonText;
      box-shadow: none;
    }

    &--checked::after {
      background: Highlight;
    }

    &--disabled {
      opacity: 1;
      outline-color: GrayText;

      &::after {
        background: GrayText;
      }
    }
  }
}
</style>
