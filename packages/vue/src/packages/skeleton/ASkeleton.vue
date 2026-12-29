<script setup lang="ts">
withDefaults(defineProps<{ shape?: 'line' | 'circle' | 'block'; animated?: boolean }>(), {
  shape: 'line',
  animated: true,
});
</script>

<template>
  <span aria-hidden="true" :class="['a-skeleton', `a-skeleton--${shape}`, { 'a-skeleton--animated': animated }]" />
</template>

<style lang="scss">
.a-skeleton {
  display: block;
  box-sizing: border-box;
  max-width: 100%;
  background-color: var(--line);
  background-color: var(
    --a-skeleton-bg,
    color-mix(in srgb, var(--text) 10%, var(--bg-bright))
  );
  border-radius: var(--a-radius, 14px);

  &--line {
    width: 100%;
    height: 0.875em;
    border-radius: var(--a-radius-full, 999px);
  }

  &--circle {
    width: 2.5rem;
    aspect-ratio: 1;
    border-radius: var(--a-radius-full, 999px);
  }

  &--block {
    width: 100%;
    height: 6rem;
  }
}

// a soft light sweep reads friendlier than a flat blink; reduced motion keeps
// the calm static placeholder
@media (prefers-reduced-motion: no-preference) {
  .a-skeleton--animated {
    background-image: linear-gradient(
      100deg,
      transparent 30%,
      var(--a-skeleton-shine, color-mix(in srgb, #fff 72%, transparent)) 50%,
      transparent 70%
    );
    background-repeat: no-repeat;
    background-size: 220% 100%;
    animation: a-skeleton-shimmer 1.6s var(--a-ease-soft, ease-in-out) infinite;
  }
}

@keyframes a-skeleton-shimmer {
  from {
    background-position: 160% 0;
  }
  to {
    background-position: -60% 0;
  }
}
</style>
