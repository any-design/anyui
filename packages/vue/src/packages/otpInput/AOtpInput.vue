<template>
  <div
    :style="$attrs.style as StyleValue"
    :class="[$attrs.class, {
      'a-otp-input': true,
      [`a-otp-input--${size}`]: size !== 'default',
      'a-otp-input--disabled': disabled,
    }]"
    role="group"
    :aria-disabled="disabled"
    @pointerdown.prevent="focusAt(storedValue.length)"
  >
    <input
      v-bind="fieldAttrs()"
      ref="inputRef"
      class="a-otp-input__hidden-input"
      :type="masked ? 'password' : 'text'"
      :value="storedValue"
      :aria-label="String($attrs['aria-label'] || 'One-time code')"
      inputmode="numeric"
      autocomplete="one-time-code"
      :disabled="disabled"
      @keydown="handleKeydown"
      @input="handleInput"
      @compositionend="handleInput"
      @paste="handlePaste"
      @focus="focusAt(activeIndex)"
      @blur="handleBlur"
    />
    <div
      v-for="(char, index) in cells"
      :key="index"
      :class="{
        'a-otp-input__cell': true,
        'a-otp-input__cell--filled': !!char,
        'a-otp-input__cell--active': focused && index === activeIndex,
      }"
      aria-hidden="true"
      @pointerdown.stop.prevent="focusAt(index)"
    >
      <transition name="a-trans-otp-char">
        <span v-if="char" class="a-otp-input__char">{{ masked ? '•' : char }}</span>
      </transition>
    </div>
  </div>
</template>

<script lang="ts">
import { useFieldAttrs, useFieldEvents } from '../formItem/useFieldEvents';
import type { StyleValue, PropType } from 'vue';
import { computed, defineComponent, nextTick, onMounted, ref, watch } from 'vue';

import { otpIndex, otpInput, otpKeydown, otpLength, otpPaste, otpValue, selectOtpCell } from '../../../../svelte/src/internal/otp.js';
import type { AOtpInputSize } from './types';

export default defineComponent({
  inheritAttrs: false,
  name: 'AOtpInput',
  props: {
    // the code which will be bound to this component.
    modelValue: {
      type: String,
      default: '',
    },
    // the number of code cells.
    length: {
      type: Number,
      default: 6,
    },
    size: {
      type: String as PropType<AOtpInputSize>,
      default: 'default',
      validator: (value: string) => ['small', 'default', 'large'].includes(value),
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    // show dots instead of the typed characters.
    masked: {
      type: Boolean,
      default: false,
    },
    autoFocus: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue', 'complete'],
  setup(props, { emit }) {
    const inputRef = ref<HTMLInputElement | undefined>();
    const storedValue = ref(otpValue(props.modelValue, props.length));
    const activeIndex = ref(otpIndex(storedValue.value.length, storedValue.value, props.length));
    const focused = ref(false);
    const cells = computed(() =>
      Array.from({ length: otpLength(props.length) }, (_, index) => storedValue.value[index] || ''),
    );

    const form = useFieldEvents(() => {
      storedValue.value = '';
      activeIndex.value = 0;
      emit('update:modelValue', '');
    });
    const handleBlur = () => {
      focused.value = false;
      form?.emit('blur');
    };
    const selectCell = () => selectOtpCell(inputRef.value, activeIndex.value);

    const focusAt = (index: number) => {
      if (props.disabled) return;
      activeIndex.value = otpIndex(index, storedValue.value, props.length);
      focused.value = true;
      inputRef.value?.focus({ preventScroll: true });
      selectCell();
    };

    const update = (raw: string, index: number) => {
      if (props.disabled) return;
      const next = otpValue(raw, props.length);
      if (inputRef.value) inputRef.value.value = next;
      activeIndex.value = otpIndex(index, next, props.length);
      selectCell();
      if (next === storedValue.value) return;
      storedValue.value = next;
      emit('update:modelValue', next);
      form?.emit('change');
      if (next.length === otpLength(props.length)) emit('complete', next);
    };

    const handleInput = (event: Event) => {
      if (!(event as InputEvent).isComposing) otpInput(event.target as HTMLInputElement, props.length, update);
    };

    watch([() => props.modelValue, () => props.length], () => {
      const next = otpValue(props.modelValue, props.length);
      if (next !== storedValue.value) {
        storedValue.value = next;
        activeIndex.value = next.length;
      }
      activeIndex.value = otpIndex(activeIndex.value, next, props.length);
      nextTick(selectCell);
    });

    onMounted(() => {
      if (props.autoFocus) focusAt(activeIndex.value);
    });

    return {
      fieldAttrs: useFieldAttrs(),
      inputRef, storedValue, cells, activeIndex, focused,
      handleBlur, focusAt, handleInput,
      handleKeydown: (event: KeyboardEvent) => otpKeydown(event, activeIndex.value, storedValue.value, update),
      handlePaste: (event: ClipboardEvent) => otpPaste(event, props.length, update),
    };
  },
});
</script>

<style lang="scss">
.a-otp-input {
  position: relative;
  display: inline-flex;
  gap: 8px;
  max-width: 100%;
  cursor: text;

  &__hidden-input {
    position: absolute;
    font-size: 16px;
    width: 1px;
    height: 1px;
    padding: 0;
    border: none;
    opacity: 0;
    pointer-events: none;
  }

  &__cell {
    width: var(--a-control-height, 40px);
    height: var(--a-control-height, 40px);
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--border);
    border-radius: var(--a-control-radius, 14px);
    background: var(--a-surface-input, var(--bg-semi-light));
    background-image: var(--a-control-sheen, none);
    box-sizing: border-box;
    color: var(--text);
    font-size: var(--a-font-size-xl, 18px);
    font-variant-numeric: tabular-nums;
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      var(--a-shadow-xs, 1px 3px 10px var(--shadow-4));
    transition:
      border-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out),
      box-shadow var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out);
  }

  &__cell--active {
    border-color: var(--primary);
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      var(--a-focus-ring, 0 0 0 3px var(--primary-18));
  }

  &__cell--filled {
    .a-otp-input__char {
      font-weight: 600;
    }
  }

  &__char {
    display: block;
  }
}

.a-otp-input--small {
  gap: 6px;

  .a-otp-input__cell {
    width: var(--a-control-height-sm, 32px);
    height: var(--a-control-height-sm, 32px);
    border-radius: var(--a-control-radius-sm, 10px);
    font-size: var(--a-font-size, 14px);
  }
}

.a-otp-input--large {
  gap: 10px;

  .a-otp-input__cell {
    width: var(--a-control-height-lg, 48px);
    height: var(--a-control-height-lg, 48px);
    border-radius: var(--a-control-radius-lg, 18px);
    // display numerals: one step above the type scale
    font-size: 22px;
  }
}

.a-otp-input--disabled {
  cursor: not-allowed;

  .a-otp-input__cell {
    color: var(--text-disabled);
    -webkit-text-fill-color: currentColor;
    opacity: 1;
    background: var(--bg-disabled);
  }
}

.a-trans-otp-char-enter-active {
  transition: transform var(--anim-duration, 200ms) var(--a-ease-spring, ease-out);
}
.a-trans-otp-char-enter-from {
  transform: scale(0.4);
}
.a-trans-otp-char-enter-to {
  transform: scale(1);
}
.a-trans-otp-char-leave-active {
  display: none;
}
</style>
