<template>
  <span ref="trigger" class="a-popper__trigger" v-bind="$attrs">
    <slot></slot>
  </span>
  <teleport v-if="mounted" to="body" :disabled="!appendToBody">
    <div
      v-if="rendered"
      :id="popupId"
      ref="popup"
      :role="kind"
      :inert="!open"
      :aria-hidden="open ? undefined : 'true'"
      :class="['a-popper__popup', popupClass]"
      :style="{ zIndex }"
    >
      <transition v-if="transition" :name="transition" appear @after-leave="finishLeave">
        <div v-show="open">
          <slot name="popup"></slot>
        </div>
      </transition>
      <slot v-else name="popup"></slot>
    </div>
  </teleport>
</template>

<script lang="ts">
import type { Placement } from '@popperjs/core';
import type { PropType } from 'vue';
import { defineComponent, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';

import { createPopperController } from '../../../../svelte/src/internal/popper.js';
import type { APopperTriggerType } from './types';

export default defineComponent({
  name: 'APopper',
  inheritAttrs: false,
  props: {
    kind: String as PropType<'tooltip' | 'menu'>,
    disabled: Boolean,
    openDelay: Number,
    // the hide delay in milliseconds
    hideDelay: {
      type: Number,
      default: 100,
    },
    // the placement of the popper, same as the popperjs
    placement: {
      type: String as PropType<Placement>,
      default: 'bottom',
    },
    // the trigger type of the popper, can be 'hover', 'click', 'manual'
    triggerType: {
      type: String as PropType<APopperTriggerType>,
      default: 'hover',
    },
    // the offset between trigger element and the popup
    offset: {
      type: Number,
      default: 18,
    },
    // the z-index value of the popup
    zIndex: {
      type: Number,
      default: 3000,
    },
    // if true, the popup will be appended to the body
    appendToBody: {
      type: Boolean,
      default: true,
    },
    // the class name of the popup
    popupClass: {
      type: String,
    },
    // the transition class name of the popup
    transition: {
      type: String,
    },
    // only effect when triggerType is "click"
    closeWhenClickOutside: {
      type: Boolean,
      default: true,
    },
    // group id for mutex
    group: {
      type: String,
      default: '',
    },
  },
  emits: ['popupStatusChanged'],
  setup(props, { expose, emit }) {
    const trigger = ref<HTMLElement>();
    const popup = ref<HTMLElement>();
    const popupId = 'a-popper-' + useId();
    const mounted = ref(false);
    const rendered = ref(false);
    const open = ref(false);
    const controller = createPopperController(() => props, (visible) => {
      if (visible || !props.transition || !popup.value) rendered.value = visible;
      open.value = visible;
      emit('popupStatusChanged', visible);
    });
    const finishLeave = () => {
      if (!open.value) rendered.value = false;
    };
    const api = {
      show: controller.show,
      hide: controller.hide,
      getTriggerEl: () => trigger.value,
      getPopupEl: () => popup.value,
    };
    expose(api);

    let unbind: (() => void) | undefined;
    onMounted(() => {
      mounted.value = true;
      if (trigger.value) unbind = controller.bind(trigger.value, popupId);
    });
    onBeforeUnmount(() => unbind?.());
    watch([() => props.triggerType, () => props.disabled, () => props.kind], () => {
      controller.hide();
      controller.describeTrigger();
    });
    watch(
      [popup, () => props.placement, () => props.offset, () => props.appendToBody],
      ([element, placement, offset, fixed], _, cleanup) => {
        if (!element) return;
        const stop = controller.position(element, placement, offset, fixed);
        if (stop) cleanup(stop);
      },
      { flush: 'post' },
    );
    return { ...api, mounted, rendered, open, trigger, popup, popupId, finishLeave };
  },
});
</script>

<style lang="scss">
.a-popper__trigger {
  display: inline-flex;
  height: max-content;
  max-width: 100%;
  align-items: center;
  &[role='button'] {
    min-width: min(24px, 100%);
    min-height: 24px;
    justify-content: center;
    cursor: pointer;
    @media (pointer: coarse) {
      min-width: min(var(--a-control-height-lg, 48px), 100%);
      min-height: var(--a-control-height-lg, 48px);
    }
  }
  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
    border-radius: var(--a-radius-sm, 10px);
  }
}

.a-popper__popup {
  display: block;
  position: absolute;
  width: max-content;
  max-width: calc(100vw - 16px);
  box-sizing: border-box;

  &[role='menu'] {
    .a-dropdown-menu, .a-popup-menu {
      box-sizing: border-box;
      max-width: calc(100vw - 16px);
      max-height: calc(100vh - 16px);
      max-height: calc(100dvh - 16px);
      overflow: auto;
      overscroll-behavior: contain;
    }
    @media (pointer: coarse) {
      .a-dropdown-menu__item, .a-popup-menu__item {
        padding-block: 14px;
      }
    }
    [role='menuitem']:focus-visible {
      background: var(--a-item-hover-bg, var(--bg-hover));
      outline: 2px solid var(--primary);
      outline-offset: -2px;
    }
  }
}

.a-trans-popmenu-enter-active {
  transition:
    opacity var(--anim-duration-quick, 100ms) ease-out,
    transform var(--anim-duration, 200ms) var(--a-ease-spring, ease-out),
    max-height var(--anim-duration-quick, 100ms) ease-out;
}
.a-trans-popmenu-leave-active {
  transition:
    opacity var(--anim-duration-quick, 100ms) ease-out,
    transform var(--anim-duration-quick, 100ms) ease-out,
    max-height var(--anim-duration-quick, 100ms) ease-out;
}
.a-trans-popmenu-enter-to {
  opacity: 1;
  transform: translateY(0px) scale(1);
  max-height: max-content;
}
.a-trans-popmenu-enter-from,
.a-trans-popmenu-leave-to {
  opacity: 0.4;
  transform: translateY(-12px) scale(0.96);
  max-height: 0;
}
</style>
