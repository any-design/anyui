<template>
  <div class="a-loading-wrapper">
    <span class="a-loading">
      <i v-for="dot in 4" :key="dot" :class="['a-loading-circle', 'a-loading-circle__' + dot]"></i>
    </span>
  </div>
</template>

<style lang="scss">
@keyframes a-loading-bounce {
  0%, 57%, 100% {
    transform: translateY(0) scale(1);
    opacity: 0.8;
  }
  28% {
    transform: translateY(-0.75em) scale(1.18);
    opacity: 1;
  }
}

.a-loading-wrapper {
  width: max-content;
  height: max-content;
  .a-loading {
    display: flex;
    height: 3em;
    align-items: center;
    gap: 0.875em;
    &-circle {
      background: var(--a-control-accent, var(--primary));
      width: 1.125em;
      height: 1.125em;
      border-radius: var(--a-radius-full, 50%);
      @media (prefers-reduced-motion: no-preference) {
        opacity: 0.8;
        animation: a-loading-bounce 1.2s var(--a-ease-spring, ease) infinite;
        @for $dot from 2 through 4 {
          &__#{$dot} {
            animation-delay: ($dot - 1) * 100ms;
          }
        }
      }
    }
  }
}

@media (forced-colors: active) {
  .a-loading-wrapper .a-loading-circle {
    forced-color-adjust: none;
    background: CanvasText;
  }
}
</style>
