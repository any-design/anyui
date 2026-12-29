<template>
  <div
    :class="{
      'a-button': true,
      [`a-button--${size}`]: size && size !== 'default',
      [`a-button--${type}`]: !!type,
      'a-button--text-shadow': textShadow,
      'a-button--round': round,
      'a-button--fill': fill,
      'a-button--anim': anim,
      'a-button--disabled': disabled,
      'a-button--icon': !!icon,
      'a-button--icon-leading': !!icon && hasContent && iconPosition === 'leading' && !loading,
      'a-button--icon-trailing': !!icon && hasContent && iconPosition === 'trailing' && !loading,
      'a-button--loading': loading,
    }"
    role="button"
    :tabindex="disabled || loading ? -1 : 0"
    :aria-disabled="disabled || loading ? 'true' : undefined"
    :aria-busy="loading || undefined"
    @click="onButtonClicked"
    @keydown="onKeyDown"
    @keyup="onKeyUp"
    @blur="cancelSpace"
  >
    <Icon v-if="icon && iconPosition === 'leading' && !loading" :icon="icon" />
    <span v-if="loading" class="a-button__loading">
      <span class="a-button__spinner">
        <Icon :icon="loadingIcon"></Icon>
      </span>
    </span>
    <span class="a-button__inner" :style="{ opacity: loading ? 0 : 1 }"
      ><slot></slot
    ></span>
    <Icon v-if="icon && iconPosition === 'trailing' && !loading" :icon="icon" />
  </div>
</template>

<script lang="ts">
import type { IconifyIcon } from '@iconify/vue';
import { Icon } from '@iconify/vue';
import type { PropType } from 'vue';
import { defineComponent, useSlots } from 'vue';

import type { ButtonType, IconPosition } from './types';

// This ui component is a button.
export default defineComponent({
  name: 'AButton',
  components: {
    Icon,
  },
  props: {
    // Style type of the button
    type: {
      type: String as PropType<ButtonType>,
      default: 'default',
    },
    // If true, a rounded border will be applied to the button
    round: {
      type: Boolean,
      default: false,
    },
    // If true, the button will perform an move up animation on hover
    anim: {
      type: Boolean,
      default: false,
    },
    // Button size
    size: {
      type: String,
      default: 'default',
    },
    // If true, the button will be disabled
    disabled: {
      type: Boolean,
      default: false,
    },
    // If true, the button will fill the parent container
    fill: {
      type: Boolean,
      default: false,
    },
    // If true, the text in the button will have be applied a text-shadow.
    textShadow: {
      type: Boolean,
      default: false,
    },
    // The icon in the button
    icon: {
      type: [String, Object] as PropType<string | IconifyIcon>,
      default: '',
    },
    // The position of the icon
    iconPosition: {
      type: String as PropType<IconPosition>,
      default: 'leading',
    },
    loading: {
      type: Boolean,
      default: false,
    },
    loadingIcon: {
      type: String as PropType<IconPosition>,
      default: 'quill:loading-spin',
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const hasContent = !!useSlots().default;

    const onButtonClicked = (e: MouseEvent) => {
      if (props.disabled || props.loading) {
        return;
      }
      emit('click', e);
    };

    let spacePressed = false;
    const cancelSpace = () => { spacePressed = false; };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== event.currentTarget || event.defaultPrevented) return;
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (event.key === ' ' && !event.repeat) spacePressed = !props.disabled && !props.loading;
      if (event.key === 'Enter' && !event.repeat && !props.disabled && !props.loading) {
        (event.currentTarget as HTMLElement).click();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.target !== event.currentTarget || event.key !== ' ' || !spacePressed) return;
      cancelSpace();
      if (event.defaultPrevented) return;
      event.preventDefault();
      if (!props.disabled && !props.loading) (event.currentTarget as HTMLElement).click();
    };

    return {
      hasContent,
      onButtonClicked,
      onKeyDown,
      onKeyUp,
      cancelSpace,
    };
  },
});
</script>

<style lang="scss">
@keyframes a-button-spinner {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.a-button {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  position: relative;
  max-width: 100%;
  min-width: 0;
  height: var(--a-control-height, 40px);
  line-height: 30px;
  padding: 4px 20px;
  background: var(--a-surface-control, var(--bg));
  background-image: var(--a-control-sheen, none);
  border-radius: var(--a-control-radius, 14px);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-sm, 0 4px 10px var(--shadow-6));
  font-size: var(--a-font-size, 14px);
  font-weight: 600;
  letter-spacing: 0.05rem;
  color: var(--a-primary-text, var(--primary));
  cursor: pointer;
  border: 1px solid var(--primary);
  user-select: none;
  box-sizing: border-box;
  white-space: nowrap;
  transition:
    transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease),
    box-shadow var(--anim-duration-quick, 120ms) ease,
    background-color var(--anim-duration-quick, 120ms) ease,
    filter var(--anim-duration-quick, 120ms) ease;

  &__inner {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: block;
    color: inherit;
  }

  &__loading {
    position: absolute;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1;
    overflow: hidden;
    background-color: color-mix(in srgb, var(--shadow) 16%, transparent);
    border-radius: inherit;
    color: inherit;
    cursor: not-allowed;
    transition: background-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out);
    font-size: 1.2em;
  }

  &__spinner {
    position: relative;
    display: inline-block;
    color: inherit;

    svg {
      display: block;
      @media (prefers-reduced-motion: no-preference) {
        animation: 0.75s a-button-spinner ease 0s infinite;
      }
    }
  }
}

.a-button:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-md, 0 6px 16px var(--shadow-8));
}
.a-button:active {
  filter: brightness(1.02);
  transform: translateY(0) scale(0.96);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-xs, 0 2px 6px var(--shadow-5));
}

.a-button.a-button--round {
  border-radius: var(--a-radius-full, 999px);
}
.a-button.a-button--large {
  font-size: var(--a-font-size-lg, 16px);
  line-height: 34px;
  padding: 6px 24px;
  height: var(--a-control-height-lg, 48px);
  border-radius: var(--a-control-radius-lg, 18px);
}
.a-button.a-button--large.a-button--round {
  border-radius: var(--a-radius-full, 999px);
}
.a-button.a-button--small {
  font-size: var(--a-font-size-xs, 12px);
  line-height: 24px;
  padding: 3px 14px;
  height: var(--a-control-height-sm, 32px);
  border-radius: var(--a-control-radius-sm, 10px);
}
.a-button.a-button--small.a-button--round {
  border-radius: var(--a-radius-full, 999px);
}

.a-button.a-button--fill {
  width: 100%;
}
.a-button.a-button--depth {
  text-shadow: 2px 2px 4px var(--shadow-12);
}
.a-button.a-button--text-shadow {
  text-shadow: 2px 2px 4px var(--shadow-12);
}

@mixin coloredButton($color) {
  .a-button.a-button--#{$color} {
    background: var(--a-#{$color}-fill, var(--#{$color}));
    color: var(--text-btn);
    border: none;
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      0 6px 18px -6px color-mix(in srgb, var(--#{$color}) 55%, transparent),
      0 2px 6px var(--shadow-4);
  }
  .a-button.a-button--#{$color}:hover {
    filter: none;
    background: color-mix(in srgb, var(--a-#{$color}-fill, var(--#{$color})) 94%, #001220);
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      0 8px 22px -6px color-mix(in srgb, var(--#{$color}) 62%, transparent),
      0 2px 6px var(--shadow-4);
  }
  .a-button.a-button--#{$color}:active {
    filter: none;
    background: color-mix(in srgb, var(--a-#{$color}-fill, var(--#{$color})) 85%, #001220);
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      0 4px 12px -4px color-mix(in srgb, var(--#{$color}) 48%, transparent);
  }
}

@include coloredButton('primary');
@include coloredButton('secondary');
@include coloredButton('info');
@include coloredButton('warn');
@include coloredButton('danger');

.a-button.a-button--gradient {
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    0 6px 18px -6px color-mix(in srgb, var(--primary) 50%, transparent);
  background: linear-gradient(42deg, var(--a-primary-fill, var(--primary)), var(--a-secondary-fill, var(--secondary)));
  color: var(--text-btn);
  border: none;
}
.a-button.a-button--gradient-reverse {
  background: linear-gradient(42deg, var(--a-secondary-fill, var(--secondary)), var(--a-primary-fill, var(--primary)));
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    0 6px 18px -6px color-mix(in srgb, var(--secondary) 50%, transparent);
  color: var(--text-btn);
  border: none;
}

.a-button.a-button--depth {
  background: linear-gradient(180deg, var(--a-primary-fill, var(--primary)) 36%, color-mix(in srgb, var(--a-primary-fill, var(--primary)) 80%, #001220));
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    0 6px 18px -6px color-mix(in srgb, var(--primary) 50%, transparent);
  color: var(--text-btn);
  border: none;
}

.a-button.a-button--anim {
  transition-duration: var(--anim-duration, 200ms);
}
.a-button.a-button--anim:hover {
  transform: translateY(-4px);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-lg, 0 4px 10px var(--shadow-24));
}

.a-button.a-button--disabled {
  transition: none;
  border: none;
  background: var(--bg-disabled) !important;
  color: var(--text-disabled) !important;
  box-shadow: none;
  cursor: not-allowed;
}
.a-button.a-button--disabled:hover,
.a-button.a-button--disabled:active {
  transform: none;
  filter: none;
}

.a-button.a-button--loading {
  cursor: not-allowed;
  transform: none;
  filter: none;
}

.a-button.a-button:focus-visible {
  outline: none;
  box-shadow:
    var(--a-focus-ring, 0 0 0 3px var(--primary-18)),
    var(--a-shadow-sm, 0 4px 10px var(--shadow-6));
}

.a-button--icon {
  display: flex;
  align-items: center;
  padding: 6px 12px;

  svg {
    font-size: 1.25em;
    flex-shrink: 0;
  }
}

.a-button--small.a-button--icon {
  padding: 4px 10px;
  svg {
    font-size: 1.125em;
  }
}
.a-button--large.a-button--icon {
  padding: 8px 15px;
  svg {
    font-size: 1.375em;
  }
}
.a-button--round.a-button--icon {
  padding: 6px 11.375px;
  svg {
    font-size: 1.375em;
  }
}
.a-button--small.a-button--round.a-button--icon {
  padding: 4px 8px;
}
.a-button--large.a-button--round.a-button--icon {
  padding: 8px 15px;
  svg {
    font-size: 1.375em;
  }
}

// leading position icon with text
.a-button--icon-leading {
  padding: 6px 18px 6px 16px;
  svg {
    margin-right: 4px;
  }
}
.a-button--small.a-button--icon-leading {
  padding: 4px 12px 4px 10px;
  svg {
    margin-right: 3px;
  }
}
.a-button--large.a-button--icon-leading {
  padding: 8px 22px 8px 18px;
  svg {
    margin-right: 6px;
  }
}
.a-button--round.a-button--icon-leading {
  padding: 6px 14px 6px 12px;
  svg {
    margin-right: 4px;
  }
}
.a-button--round.a-button--small.a-button--icon-leading {
  padding: 4px 10px 4px 8px;
  svg {
    margin-right: 3px;
  }
}
.a-button--round.a-button--large.a-button--icon-leading {
  padding: 8px 20px 8px 16px;
  svg {
    margin-right: 6px;
  }
}

// trailing position icon with text
.a-button--icon-trailing {
  padding: 6px 16px 6px 18px;
  svg {
    margin-left: 4px;
  }
}
.a-button--small.a-button--icon-trailing {
  padding: 4px 10px 4px 12px;
  svg {
    margin-left: 3px;
  }
}
.a-button--large.a-button--icon-trailing {
  padding: 8px 18px 8px 22px;
  svg {
    margin-left: 6px;
  }
}
.a-button--round.a-button--icon-trailing {
  padding: 6px 12px 6px 16px;
  svg {
    margin-left: 4px;
  }
}
.a-button--round.a-button--small.a-button--icon-trailing {
  padding: 4px 8px 4px 11px;
  svg {
    margin-left: 3px;
  }
}
.a-button--round.a-button--large.a-button--icon-trailing {
  padding: 8px 16px 8px 21px;
  svg {
    margin-left: 6px;
  }
}

.a-button--loading:hover {
  transform: none;

  .a-button__loading {
    background-color: color-mix(in srgb, var(--shadow) 24%, transparent);
  }
}
.a-button--loading:active {
  transform: none;

  .a-button__loading {
    background-color: color-mix(in srgb, var(--shadow) 24%, transparent);
  }
}

@media (prefers-reduced-motion: reduce) {
  .a-button {
    transition: none;
  }
  .a-button.a-button:hover,
  .a-button.a-button:active {
    transform: none;
  }
}
</style>
