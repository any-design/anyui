<template>
  <span
    :class="['a-clickable-text', type && `a-clickable-text--${type}`]"
    role="button"
    tabindex="0"
    @click="handleClick"
    @keydown="handleKeydown"
    ><slot></slot
  ></span>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

import { activateOnKey } from '../../../../svelte/src/internal/a11y.js';

export default defineComponent({
  name: 'AClickableText',
  props: {
    // the type of clickable text, available values: 'primary', 'secondary'.
    type: {
      type: String,
      default: '',
    },
  },
  emits: ['click'],
  methods: {
    handleClick() {
      // will be emitted when the text is clicked by user.
      this.$emit('click');
    },
    handleKeydown(event: KeyboardEvent) {
      activateOnKey(event, () => this.handleClick());
    },
  },
});
</script>

<style lang="scss">
.a-clickable-text {
  display: inline-block;
  max-width: 100%;
  line-height: max(24px, 1.4em);
  color: var(--text);
  cursor: pointer;
  border-radius: var(--a-radius-xs, 6px);
  transition:
    color var(--anim-duration-quick, 120ms) ease,
    box-shadow var(--anim-duration-quick, 120ms) ease;
}
.a-clickable-text:focus-visible {
  outline: none;
  box-shadow: var(--a-focus-ring, 0 0 0 3px var(--primary-18));
}
.a-clickable-text:hover {
  color: color-mix(in srgb, var(--text) 85%, transparent);
}
.a-clickable-text:active {
  color: color-mix(in srgb, var(--text) 72%, transparent);
}

@mixin coloredClickcableText($color) {
  .a-clickable-text.a-clickable-text--#{$color} {
    color: var(--a-#{$color}-text, var(--#{$color}));
  }
  .a-clickable-text.a-clickable-text--#{$color}:hover {
    color: color-mix(in srgb, var(--a-#{$color}-text, var(--#{$color})) 85%, var(--text));
  }
  .a-clickable-text.a-clickable-text--#{$color}:active {
    color: color-mix(in srgb, var(--a-#{$color}-text, var(--#{$color})) 72%, var(--text));
  }
}

@include coloredClickcableText('primary');
@include coloredClickcableText('secondary');
@include coloredClickcableText('danger');
@include coloredClickcableText('warn');
@include coloredClickcableText('info');
</style>
