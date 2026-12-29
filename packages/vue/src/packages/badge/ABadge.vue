<script setup lang="ts">
import { computed } from 'vue';
import { badgeText } from '../../../../svelte/src/internal/badge.js';

const props = withDefaults(defineProps<{
  count?: number;
  max?: number;
  showZero?: boolean;
  dot?: boolean;
  label?: string;
}>(), { max: 99 });
const text = computed(() => badgeText(props.count, props.max, props.showZero, props.dot));
</script>

<template>
  <span class="a-badge">
    <slot />
    <span v-if="text !== null" class="a-badge__mark" :class="{ 'a-badge__mark--dot': dot, 'a-badge__mark--attached': $slots.default }">
      <span aria-hidden="true">{{ text }}</span>
      <span v-if="label || !dot" class="a-badge__description">{{ label || count }}</span>
    </span>
  </span>
</template>

<style lang="scss">
.a-badge {
  position: relative;
  display: inline-flex;
  vertical-align: middle;
  align-items: center;

  &__mark {
    // deepened primary keeps the white count above 4.5:1 contrast while the
    // top-lit gradient, sheen and tinted glow keep it bright and tactile
    --a-badge-fill: color-mix(in srgb, var(--primary) 76%, #142642);
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.25rem;
    height: 1.25rem;
    padding-inline: 0.375rem;
    border-radius: var(--a-radius-full, 999px);
    background: var(--primary);
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--a-badge-fill) 95%, #fff),
      var(--a-badge-fill)
    );
    color: var(--text-btn, #fff);
    font-size: 0.6875rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    letter-spacing: 0.01em;
    white-space: nowrap;
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #fff 24%, transparent),
      0 2px 6px -1px var(--primary-40, var(--shadow-10));
    pointer-events: none;
  }

  &__mark--attached {
    position: absolute;
    z-index: 1;
    inset-block-start: -0.5rem;
    inset-inline-end: -0.5rem;
    // the ring separates the mark from whatever it sits on
    box-shadow:
      0 0 0 2px var(--bg-bright),
      0 2px 8px -1px var(--primary-40, var(--shadow-10));
  }

  &__mark--dot {
    width: 0.5rem;
    min-width: 0;
    height: 0.5rem;
    padding: 0;
  }

  &__mark--dot.a-badge__mark--attached {
    inset-block-start: -0.125rem;
    inset-inline-end: -0.125rem;
  }

  &__description {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .a-badge__mark {
    animation: a-badge-pop var(--anim-duration-slow, 320ms) var(--a-ease-spring, ease-out) both;
  }
}

@keyframes a-badge-pop {
  from {
    opacity: 0;
    transform: scale(0.4);
  }
}
</style>
