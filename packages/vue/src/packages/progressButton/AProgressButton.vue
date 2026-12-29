<template>
  <div
    :class="{
      'a-progress-button': true,
      'a-progress-button--round': round,
      'a-progress-button--fill': fill,
      'a-progress-button--disabled': disabled,
      'a-progress-button--striped': striped,
      'a-progress-button--active': active,
      'a-progress-button--indeterminate': indeterminate,
      [`a-progress-button--${type}`]: !!type,
      [`a-progress-button--${status}`]: true,
      [`a-progress-button--${size}`]: size !== 'default',
    }"
    role="button"
    :tabindex="disabled ? -1 : 0"
    :aria-disabled="disabled"
    :style="rootStyle"
    @click="onClicked"
    @keydown="onKeydown"
  >
    <div class="a-progress-button__bar" :style="barStyle">
      <span v-if="striped" class="a-progress-button__stripes"></span>
    </div>
    <span class="a-progress-button__inner">
      <slot></slot>
    </span>
    <span v-if="type === 'solid' && !indeterminate" class="a-progress-button__inner a-progress-button__inner-fill" aria-hidden="true" inert>
      <slot></slot>
    </span>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';

import { activateOnKey } from '../../../../svelte/src/internal/a11y.js';
import type { AProgressButtonSize, AProgressButtonStatus, AProgressButtonType } from './types';

// A button whose background is a progress bar — useful for "download", "upload"
// or any long-running action where you want to show progress right on the CTA.
export default defineComponent({
  name: 'AProgressButton',
  props: {
    // progress value, 0–100 (clamped).
    value: {
      type: Number,
      default: 0,
    },
    // visual style — `outline` keeps a tinted bar over a transparent surface;
    // `solid` uses a borderless gradient background whose size follows progress.
    type: {
      type: String as () => AProgressButtonType,
      default: 'outline',
    },
    // color status — drives both the bar and the label tint.
    status: {
      type: String as () => AProgressButtonStatus,
      default: 'primary',
    },
    // rounded pill shape.
    round: {
      type: Boolean,
      default: false,
    },
    // fill the parent width.
    fill: {
      type: Boolean,
      default: false,
    },
    // disable interaction.
    disabled: {
      type: Boolean,
      default: false,
    },
    // animated diagonal stripes over the bar.
    striped: {
      type: Boolean,
      default: false,
    },
    // animate stripes sliding rightward (only meaningful with striped).
    active: {
      type: Boolean,
      default: false,
    },
    // indeterminate animation instead of a static fill.
    indeterminate: {
      type: Boolean,
      default: false,
    },
    // density.
    size: {
      type: String as () => AProgressButtonSize,
      default: 'default',
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const percent = computed(() => Math.min(100, Math.max(0, props.value)));

    const barStyle = computed(() => ({
      width: `${percent.value}%`,
    }));

    const rootStyle = computed(() => ({
      '--a-progress-button-progress': `${percent.value}%`,
    }));

    const onClicked = (e: MouseEvent) => {
      if (props.disabled) {
        return;
      }
      emit('click', e);
    };

    const onKeydown = (e: KeyboardEvent) => {
      if (props.disabled) {
        return;
      }
      activateOnKey(e, () => emit('click', e));
    };

    return {
      percent,
      barStyle,
      rootStyle,
      onClicked,
      onKeydown,
    };
  },
});
</script>

<style lang="scss">
.a-progress-button {
  --a-progress-button-color: var(--primary);
  --a-progress-button-text: var(--a-primary-text, var(--a-progress-button-color));
  --a-progress-button-solid-fill: var(--a-primary-fill, var(--a-progress-button-color));
  --a-progress-button-progress: 0%;
  --a-progress-button-fill: color-mix(in srgb, var(--a-progress-button-color) 14%, transparent);
  --a-progress-button-fill-strong: color-mix(
    in srgb,
    var(--a-progress-button-color) 24%,
    transparent
  );
  --a-progress-button-solid-shade: 0%;
  --a-progress-button-solid-track: color-mix(
    in srgb,
    var(--a-progress-button-color) 12%,
    var(--a-surface-control, var(--bg)) 88%
  );
  --a-progress-button-solid-filled-text: var(--text-btn, #fff);
  --a-progress-button-bar-duration: var(--anim-duration, 200ms);
  --a-progress-button-bar-ease: var(--a-ease-soft, cubic-bezier(0.22, 0.61, 0.36, 1));

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: var(--a-control-height, 40px);
  line-height: 30px;
  padding: 4px 20px;
  border-radius: var(--a-control-radius, 14px);
  border: 1px solid var(--a-progress-button-color);
  background: var(--a-surface-control, var(--bg));
  background-image: var(--a-control-sheen, none);
  color: color-mix(in srgb, var(--a-progress-button-text) 68%, var(--text));
  font-size: var(--a-font-size, 14px);
  font-weight: 600;
  letter-spacing: 0.05rem;
  text-shadow: none;
  user-select: none;
  cursor: pointer;
  overflow: hidden;
  white-space: nowrap;
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-sm, 0 4px 10px var(--shadow-6));
  transition:
    transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease),
    box-shadow var(--anim-duration-quick, 120ms) ease,
    border-color var(--anim-duration-quick, 120ms) ease,
    background-color var(--anim-duration-quick, 120ms) ease,
    background-size var(--a-progress-button-bar-duration) var(--a-progress-button-bar-ease),
    color var(--anim-duration-quick, 120ms) ease;

  &__bar {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(
      90deg,
      var(--a-progress-button-fill),
      var(--a-progress-button-fill-strong)
    );
    overflow: hidden;
    // Smooth, slightly springy bar growth so progress changes feel alive.
    transition:
      width var(--a-progress-button-bar-duration) var(--a-progress-button-bar-ease),
      background var(--anim-duration-quick, 120ms) ease;
    z-index: 0;
  }

  &__stripes {
    --a-progress-button-stripe: color-mix(in srgb, var(--a-progress-button-color) 18%, transparent);
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-image: linear-gradient(
      45deg,
      var(--a-progress-button-stripe) 25%,
      transparent 25%,
      transparent 50%,
      var(--a-progress-button-stripe) 50%,
      var(--a-progress-button-stripe) 75%,
      transparent 75%,
      transparent
    );
    background-size: 18px 18px;
    opacity: 0.88;
  }

  &__inner {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    z-index: 1;
    color: inherit;
    text-shadow: inherit;
    // keep text crisp above the moving bar without truncation
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__inner-fill {
    display: none;
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    padding: inherit;
    z-index: 2;
    color: var(--a-progress-button-solid-filled-text);
    pointer-events: none;
    clip-path: inset(0 calc(100% - var(--a-progress-button-progress)) 0 0);
    transition: clip-path var(--a-progress-button-bar-duration) var(--a-progress-button-bar-ease);
  }
}

.a-progress-button:hover:not(.a-progress-button--disabled) {
  transform: translateY(-1px);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-md, 0 6px 16px var(--shadow-8));
}
.a-progress-button:active:not(.a-progress-button--disabled) {
  transform: translateY(0) scale(0.96);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-xs, 0 2px 6px var(--shadow-5));
}
.a-progress-button:focus-visible {
  outline: none;
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    0 0 0 3px color-mix(in srgb, var(--a-progress-button-color) 22%, transparent);
}

.a-progress-button--round {
  border-radius: var(--a-radius-full, 999px);
}
.a-progress-button--fill {
  width: 100%;
}
.a-progress-button--small {
  height: var(--a-control-height-sm, 32px);
  line-height: 24px;
  padding: 3px 14px;
  font-size: var(--a-font-size-xs, 12px);
  border-radius: var(--a-control-radius-sm, 10px);
}
.a-progress-button--small.a-progress-button--round {
  border-radius: var(--a-radius-full, 999px);
}
.a-progress-button--large {
  height: var(--a-control-height-lg, 48px);
  line-height: 34px;
  padding: 6px 24px;
  font-size: var(--a-font-size-lg, 16px);
  border-radius: var(--a-control-radius-lg, 18px);
}
.a-progress-button--large.a-progress-button--round {
  border-radius: var(--a-radius-full, 999px);
}

// status tints
.a-progress-button--secondary {
  --a-progress-button-color: var(--secondary);
  --a-progress-button-text: var(--a-secondary-text, var(--a-progress-button-color));
  --a-progress-button-solid-fill: var(--a-secondary-fill, var(--a-progress-button-color));
}
.a-progress-button--success {
  --a-progress-button-color: var(--success);
  --a-progress-button-text: var(--a-success-text, var(--a-progress-button-color));
  --a-progress-button-solid-fill: var(--a-success-fill, var(--a-progress-button-color));
}
.a-progress-button--warn {
  --a-progress-button-color: var(--warn);
  --a-progress-button-text: var(--a-warn-text, var(--a-progress-button-color));
  --a-progress-button-solid-fill: var(--a-warn-fill, var(--a-progress-button-color));
}
.a-progress-button--danger {
  --a-progress-button-color: var(--danger);
  --a-progress-button-text: var(--a-danger-text, var(--a-progress-button-color));
  --a-progress-button-solid-fill: var(--a-danger-fill, var(--a-progress-button-color));
}
.a-progress-button--info {
  --a-progress-button-color: var(--info);
  --a-progress-button-text: var(--a-info-text, var(--a-progress-button-color));
  --a-progress-button-solid-fill: var(--a-info-fill, var(--a-progress-button-color));
}

// solid variant — borderless, with the root background image sized to progress.
// A second clipped label layer keeps the text readable across the fill edge.
.a-progress-button--solid {
  border: 0;
  background-color: var(--a-progress-button-solid-track);
  --a-progress-button-ink: color-mix(
    in srgb, #001220 var(--a-progress-button-solid-shade), var(--a-progress-button-solid-fill)
  );
  background-image: linear-gradient(90deg, var(--a-progress-button-ink), var(--a-progress-button-ink));
  background-repeat: no-repeat;
  background-position: left center;
  background-size: var(--a-progress-button-progress) 100%;
  color: color-mix(in srgb, var(--a-progress-button-text) 68%, var(--text));
  text-shadow: none;
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    0 6px 18px -6px color-mix(in srgb, var(--a-progress-button-color) 45%, transparent),
    var(--a-shadow-sm, 0 4px 10px var(--shadow-6));

  .a-progress-button__bar {
    background: transparent;
  }

  .a-progress-button__inner-fill {
    display: inline-flex;
  }

  &:hover:not(.a-progress-button--disabled) {
    --a-progress-button-solid-shade: 6%;
  }
  &:active:not(.a-progress-button--disabled) {
    --a-progress-button-solid-shade: 12%;
  }
  &:focus-visible {
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      0 0 0 3px color-mix(in srgb, var(--a-progress-button-color) 35%, transparent);
  }
}

// A light stripe on a solid warning fill washes out the white label.
.a-progress-button--solid:not(.a-progress-button--indeterminate) .a-progress-button__stripes {
  --a-progress-button-stripe: rgb(0 18 32 / 14%);
}

.a-progress-button--striped.a-progress-button--active .a-progress-button__stripes {
  @media (prefers-reduced-motion: no-preference) {
    animation: a-progress-button-stripes 0.7s linear infinite;
  }
}

@keyframes a-progress-button-stripes {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: 18px 0;
  }
}

// A single label sits above the moving sliver, so use the lighter fill
// in both modes. Only determinate solid buttons have a clipped second label.
.a-progress-button--indeterminate:not(.a-progress-button--disabled) .a-progress-button__bar {
  width: 35% !important;
  background: linear-gradient(
    90deg,
    transparent,
    var(--a-progress-button-fill),
    var(--a-progress-button-fill-strong),
    transparent
  );
  @media (prefers-reduced-motion: no-preference) {
    animation: a-progress-button-indeterminate 1.1s var(--a-ease-soft, ease-in-out) infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    width: 100% !important;
  }
}
.a-progress-button--solid.a-progress-button--indeterminate {
  background-size: 0 100%;
}

@keyframes a-progress-button-indeterminate {
  0% {
    left: -35%;
  }
  100% {
    left: 100%;
  }
}

.a-progress-button--disabled {
  cursor: not-allowed;
  border-color: transparent;
  background: var(--bg-disabled) !important;
  color: color-mix(in srgb, var(--text-disabled) 75%, var(--text)) !important;
  text-shadow: none;
  box-shadow: none;

  .a-progress-button__bar {
    background: color-mix(in srgb, var(--text-disabled) 12%, transparent);
    animation: none;
    transition: none;
  }
  .a-progress-button__stripes {
    display: none;
  }
  .a-progress-button__inner {
    color: inherit;
  }
  .a-progress-button__inner-fill {
    display: none;
  }
}
</style>
