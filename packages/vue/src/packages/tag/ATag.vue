<template>
  <div
    :class="{
      'a-tag': true,
      'a-tag--round': !!round,
      [`a-tag--${size}`]: true,
      'a-tag--custom-color': color || bgColor,
    }"
    :style="tagStyle"
  >
    <slot></slot>
  </div>
</template>

<script lang="ts">
import type { CSSProperties, PropType } from 'vue';
import { defineComponent, computed } from 'vue';

export default defineComponent({
  props: {
    // if true, the tag will have a rounded border
    round: {
      type: Boolean,
      default: false,
    },
    // size of the tag, can be 'default', 'small', 'large'
    size: {
      type: String as PropType<'default' | 'small' | 'large'>,
      default: 'default',
    },
    // a color in hex, like '#1faeff', or a css variable.
    color: {
      type: String,
      default: '',
    },
    // a color in hex, like '#1faeff', or a css variable.
    bgColor: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    const tagStyle = computed<CSSProperties>(() => ({
      backgroundColor: props.bgColor || (props.color ? `color-mix(in srgb, ${props.color} 12%, transparent)` : undefined),
      color: props.color || undefined,
    }));

    return {
      tagStyle,
    };
  },
});
</script>

<style lang="scss">
// tags sit one step below controls: 20 / 24 / 28px tall, rounded like a
// button by default and a pill with `round`
.a-tag {
  height: 24px;
  padding: 0 10px;
  background: var(--a-surface-control, var(--bg-bright));
  background-image: var(--a-control-sheen, none);
  border: 1px solid var(--a-surface-border-color, transparent);
  color: var(--text);
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: var(--a-font-size-sm, 13px);
  font-weight: 500;
  line-height: 1;
  border-radius: var(--a-radius-sm, 10px);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-xs, 1px 2px 8px var(--shadow-6));
  white-space: nowrap;
}
.a-tag--small {
  height: 20px;
  padding: 0 8px;
  font-size: var(--a-font-size-xs, 12px);
  border-radius: var(--a-radius-xs, 6px);
}
.a-tag--large {
  height: 28px;
  padding: 0 12px;
  font-size: var(--a-font-size, 14px);
  border-radius: var(--a-radius-sm, 10px);
}
.a-tag.a-tag--round {
  border-radius: var(--a-radius-full, 999px);
}
</style>
