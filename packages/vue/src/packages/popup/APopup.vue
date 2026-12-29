<template>
  <teleport v-if="mounted" :disabled="!appendToBody" to="body">
    <transition name="a-popup">
      <div
        v-if="visible"
        ref="wrapper"
        class="a-popup"
        :style="wrapperStyles"
        role="dialog"
        tabindex="-1"
        aria-label="Popup"
        :aria-modal="showMask || undefined"
        v-bind="$attrs"
      >
        <div v-if="showMask" class="a-popup__mask" @click="onMaskClicked"></div>
        <div class="a-popup__panel" :style="panelStyles" @click.stop>
          <slot></slot>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script lang="ts">
import type { CSSProperties } from 'vue';
import { computed, defineComponent, onMounted, ref, watch } from 'vue';

import { attachOverlay } from '../../../../svelte/src/internal/overlay.js';

// A low-level centered overlay primitive, used by ADialog and friends.
export default defineComponent({
  name: 'APopup',
  inheritAttrs: false,
  props: {
    // the visibility value which will be bound to the component.
    modelValue: {
      type: Boolean,
      default: false,
    },
    // if true, the popup will be teleported to body.
    appendToBody: {
      type: Boolean,
      default: true,
    },
    // if true, clicking the mask (or pressing Esc) closes the popup.
    maskClosable: {
      type: Boolean,
      default: true,
    },
    // if false, the mask layer will not render.
    showMask: {
      type: Boolean,
      default: true,
    },
    // the width of the panel, can be a number (px) or any css width.
    width: {
      type: [Number, String],
      default: undefined,
    },
    // the z-index value of the popup.
    zIndex: {
      type: Number,
      default: 1000,
    },
  },
  emits: ['update:modelValue', 'open', 'close'],
  setup(props, { emit }) {
    const visible = ref(props.modelValue);
    const mounted = ref(false);
    const wrapper = ref<HTMLElement>();
    const wrapperStyles = computed<CSSProperties>(() => ({
      zIndex: props.zIndex,
    }));

    const panelStyles = computed<CSSProperties>(() => {
      if (typeof props.width === 'number') {
        return { width: `${props.width}px` };
      }
      if (props.width) {
        return { width: props.width };
      }
      return {};
    });

    const doClose = () => {
      if (!visible.value) {
        return;
      }
      visible.value = false;
      emit('update:modelValue', false);
      emit('close');
    };

    const onMaskClicked = () => {
      if (!props.maskClosable) {
        return;
      }
      doClose();
    };

    watch(() => props.modelValue, (next) => {
      if (next === visible.value) return;
      visible.value = next;
      emit(next ? 'open' : 'close');
    });
    watch(
      [wrapper, visible, () => props.showMask, () => props.zIndex],
      ([node, active, modal, order], _, cleanup) => {
        if (node && active) cleanup(attachOverlay(node, { modal, order, lock: modal, close: onMaskClicked }));
      },
      { flush: 'post' },
    );
    onMounted(() => { mounted.value = true; });

    return {
      visible,
      wrapper,
      mounted,
      wrapperStyles,
      panelStyles,
      onMaskClicked,
    };
  },
});
</script>

<style lang="scss">
// transition
.a-popup-enter-active {
  transition: opacity var(--anim-duration-slow, 320ms) ease;
  .a-popup__mask {
    transition: opacity var(--anim-duration-slow, 320ms) ease;
  }
  .a-popup__panel {
    transition:
      transform var(--anim-duration-slow, 320ms) var(--a-ease-spring, ease),
      opacity var(--anim-duration, 200ms) var(--a-ease-soft, ease);
  }
}
.a-popup-leave-active {
  transition: opacity var(--anim-duration, 200ms) ease;
  .a-popup__mask {
    transition: opacity var(--anim-duration, 200ms) ease;
  }
  .a-popup__panel {
    transition:
      transform var(--anim-duration, 200ms) var(--a-ease-soft, ease),
      opacity var(--anim-duration, 200ms) ease;
  }
}
.a-popup-enter-from {
  .a-popup__mask {
    opacity: 0;
  }
  .a-popup__panel {
    opacity: 0;
    transform: scale(0.92) translateY(16px);
  }
}
.a-popup-leave-to {
  .a-popup__mask {
    opacity: 0;
  }
  .a-popup__panel {
    opacity: 0;
    transform: scale(0.96);
  }
}
.a-popup-enter-to,
.a-popup-leave-from {
  .a-popup__mask {
    opacity: 1;
  }
  .a-popup__panel {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.a-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  // let clicks fall through where there is no mask
  pointer-events: none;

  &__mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: var(--mask);
    pointer-events: auto;
  }

  &__panel {
    position: relative;
    max-width: calc(100vw - 32px);
    max-height: calc(100vh - 64px);
    max-height: calc(100dvh - 64px);
    overscroll-behavior: contain;
    overflow: auto;
    box-sizing: border-box;
    background: var(--a-surface, var(--bg-bright));
    background-image: var(--a-surface-sheen, none);
    -webkit-backdrop-filter: var(--a-surface-backdrop, none);
    backdrop-filter: var(--a-surface-backdrop, none);
    border: 1px solid var(--a-surface-border-color, transparent);
    border-radius: var(--a-radius-xl, 22px);
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      var(--a-shadow-lg, 0 8px 16px var(--shadow-6));
    pointer-events: auto;
  }
}
</style>
