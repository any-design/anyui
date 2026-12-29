<template>
  <div
    v-if="renderComponent"
    ref="element"
    :inert="!visible"
    :class="{
      'a-collapse': true,
      [`a-collapse--collapsed-${direction}`]: collapsed,
    }"
    :style="elementStyle"
  >
    <slot></slot>
  </div>
</template>

<script lang="ts">
import type { CSSProperties, PropType } from 'vue';
import { computed } from 'vue';
import { defineComponent, nextTick, ref, watch } from 'vue';

import type { Timeout } from '@/utils/types';

const TRANSITION_DURATION = 200;

export default defineComponent({
  props: {
    // if true, the content in default slot will be visible.
    visible: {
      type: Boolean,
      default: false,
    },
    // the direction of the collapse, can be 'horizontal' or 'vertical'.
    direction: {
      type: String as PropType<'horizontal' | 'vertical'>,
      default: 'vertical',
    },
    // if true, the collapse will not be destroyed when it is collapsed.
    alwaysRender: {
      type: Boolean,
      default: false,
    },
    // A render delay after the value changed, in milliseconds.
    renderWaitTime: {
      type: Number,
      default: 100,
    },
  },
  setup(props) {
    const collapsed = ref(!props.visible);
    const rendered = ref(props.visible);
    const element = ref<Element | undefined>();
    const elementStyle = ref<Partial<CSSProperties> | undefined>();
    const renderComponent = computed(() => {
      if (props.alwaysRender) {
        return true;
      }
      return rendered.value;
    });

    watch(
      () => props.visible,
      async (visible, _previous, onCleanup) => {
        let cancelled = false;
        let frame = 0;
        let finish: Timeout;
        onCleanup(() => {
          cancelled = true;
          if (frame) cancelAnimationFrame(frame);
          clearTimeout(finish);
        });
        if (visible) rendered.value = true;
        await nextTick();
        if (cancelled || !element.value) return;
        const el = element.value;
        const vertical = props.direction === 'vertical';
        const size = vertical ? 'maxHeight' : 'maxWidth';
        const target = vertical ? el.scrollHeight : el.scrollWidth;
        const start = vertical ? el.clientHeight : el.clientWidth;
        elementStyle.value = { [size]: `${start}px` };
        // Allow the starting size to paint before transitioning to the other end.
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            collapsed.value = !visible;
            elementStyle.value = visible ? { [size]: `${target}px` } : undefined;
            finish = setTimeout(() => {
              elementStyle.value = undefined;
              if (!visible) rendered.value = false;
            }, TRANSITION_DURATION + (visible ? 0 : props.renderWaitTime));
          });
        });
      },
    );

    return {
      collapsed,
      element,
      elementStyle,
      rendered,
      renderComponent,
    };
  },
});
</script>

<style lang="scss">
.a-collapse {
  width: max-content;
  max-width: 100%;
  height: max-content;
  overflow: hidden;
  transition: max-width var(--anim-duration, 200ms) var(--a-ease-soft, ease),
    max-height var(--anim-duration, 200ms) var(--a-ease-soft, ease-out);
}
.a-collapse--collapsed-horizontal {
  max-width: 0;
}
.a-collapse--collapsed-vertical {
  max-height: 0;
}
</style>
