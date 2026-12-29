<template>
  <div
    ref="element"
    :class="{
      'a-tab': true,
      'a-tab--active': active,
      'a-tab--disabled': disabled,
    }"
    role="tab"
    :id="tabId"
    :aria-controls="panelId"
    :aria-selected="active"
    :aria-disabled="disabled"
    :tabindex="disabled ? -1 : tabIndex"
    @click="handleClick"
    @keydown="handleKeyDown"
  >
    <span v-if="icon" class="a-tab__icon">
      <Icon :icon="icon" />
    </span>
    <span class="a-tab__label"><slot></slot></span>
  </div>
</template>

<script lang="ts">
import { defineComponent, inject, ref } from 'vue';
import { Icon } from '@iconify/vue';
import { TABS_CONTEXT } from './constants';

export default defineComponent({
  name: 'ATab',
  components: { Icon },
  props: {
    // the value that identifies this tab. when omitted, the index is used.
    value: {
      type: [String, Number],
      default: undefined,
    },
    // disable interaction for this tab.
    disabled: {
      type: Boolean,
      default: false,
    },
    // leading icon name (iconify).
    icon: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    const ctx = inject(TABS_CONTEXT, undefined);
    const element = ref<HTMLElement | undefined>();

    const tab = ctx?.registerTab(() => props.value, () => props.disabled);
    const active = tab?.active ?? false;

    const handleClick = () => {
      if (props.disabled) return;
      if (tab) {
        ctx?.select(tab.key.value);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (props.disabled || event.target !== event.currentTarget) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleClick();
        return;
      }
      const bar = element.value?.closest('[role="tablist"]');
      const tabs = Array.from(bar?.querySelectorAll<HTMLElement>('[role="tab"]:not([aria-disabled="true"])') ?? [])
        .filter((item) => item.closest('[role="tablist"]') === bar);
      if (!tabs.length || !element.value) return;
      const current = tabs.indexOf(element.value);
      let next: number;
      if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    };

    return {
      element,
      active,
      tabIndex: tab?.tabIndex ?? 0,
      tabId: tab?.tabId,
      panelId: tab?.panelId,
      handleClick,
      handleKeyDown,
    };
  },
});
</script>

<style lang="scss">
.a-tab {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  height: 40px;
  box-sizing: border-box;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  color: var(--text-secondary, var(--text));
  font-size: var(--a-font-size, 14px);
  font-weight: 600;
  letter-spacing: 0.05rem;
  position: relative;
  z-index: 1;
  // springy overshoot for the hover lift, soft ease for the color cross-fade
  transition:
    transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease),
    color var(--anim-duration, 200ms) var(--a-ease-soft, ease);

  &__icon {
    display: inline-flex;
    align-items: center;
    font-size: 16px;
    color: var(--text-disabled);
    transition: color var(--anim-duration, 200ms) ease;
  }

  &__label {
    display: inline-flex;
    align-items: center;
    color: inherit;
    transition: color var(--anim-duration, 200ms) ease;
  }

  &:hover:not(.a-tab--disabled, .a-tab--active) {
    color: var(--a-primary-text, var(--primary));
    // a tiny upward nudge — the signature anyui control hover
    transform: translateY(-1px);
    .a-tab__icon {
      color: var(--a-primary-text, var(--primary));
    }
  }
  &:active:not(.a-tab--disabled) {
    // squish on press, like buttons / checkboxes
    transform: translateY(0) scale(0.97);
  }

  // Give the selected tab a shape cue without changing the label width.
  .a-tabs--default > .a-tabs__bar &,
  .a-tabs--line > .a-tabs__bar & {
    &--active {
      color: var(--a-primary-text, var(--primary));

      &::after {
        content: '';
        position: absolute;
        inset-inline: 0;
        bottom: 1px;
        width: min(45%, 28px);
        margin-inline: auto;
        border-bottom: 3px solid currentColor;
        border-radius: var(--a-radius-full, 999px);
      }

      .a-tab__icon {
        color: var(--a-primary-text, var(--primary));
      }
    }
  }

  &--disabled {
    cursor: not-allowed;
    color: var(--text-disabled);
    .a-tab__icon {
      color: var(--text-disabled);
    }
  }
}

.a-tabs--bottom > .a-tabs__bar .a-tab--active::after {
  top: 1px;
  bottom: auto;
}

.a-tabs--small > .a-tabs__bar .a-tab {
  height: 32px;
  padding: 0 12px;
  font-size: var(--a-font-size-sm, 13px);
}
.a-tabs--large > .a-tabs__bar .a-tab {
  height: 48px;
  padding: 0 22px;
  font-size: var(--a-font-size-lg, 16px);
}

// Scope the tray treatment to its own tab bar so nested tabs keep their style.
.a-tabs--card > .a-tabs__bar {
  .a-tab {
    border-radius: var(--a-radius, 14px);
    transition:
      transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease),
      background-color var(--anim-duration-quick, 120ms) ease,
      color var(--anim-duration, 200ms) ease,
      box-shadow var(--anim-duration-quick, 120ms) ease;

    &:hover:not(.a-tab--disabled, .a-tab--active) {
      background-color: var(--primary-12, color-mix(in srgb, var(--primary) 12%, transparent));
      color: var(--a-primary-text, var(--primary));
      transform: translateY(-1px);
    }

    &--active {
      background: linear-gradient(180deg, var(--a-primary-fill, var(--primary)), color-mix(in srgb, var(--a-primary-fill, var(--primary)) 85%, #001220));
      color: var(--text-btn, #fff);
      box-shadow:
        var(--a-surface-highlight, 0 0 #0000),
        0 6px 18px -6px color-mix(in srgb, var(--primary) 55%, transparent),
        0 2px 6px var(--shadow-4);

      .a-tab__icon {
        color: var(--text-btn, #fff);
      }

      &:focus-visible {
        outline-color: currentColor;
      }

      @media (forced-colors: active) {
        text-decoration: underline;
        text-underline-offset: 0.2em;
      }

      &:hover {
        background: linear-gradient(180deg, var(--a-primary-fill, var(--primary)), color-mix(in srgb, var(--a-primary-fill, var(--primary)) 78%, #001220));
        box-shadow:
          var(--a-surface-highlight, 0 0 #0000),
          0 8px 22px -6px color-mix(in srgb, var(--primary) 62%, transparent),
          0 2px 6px var(--shadow-4);
        transform: translateY(-1px);
      }

      &:active {
        background: var(--a-primary-fill, var(--primary));
        box-shadow:
          var(--a-surface-highlight, 0 0 #0000),
          0 4px 12px -4px color-mix(in srgb, var(--primary) 48%, transparent);
        transform: translateY(0) scale(0.97);
      }
    }
  }
}

.a-tabs--card.a-tabs--small > .a-tabs__bar .a-tab {
  border-radius: var(--a-radius-sm, 10px);
}
.a-tabs--card.a-tabs--large > .a-tabs__bar .a-tab {
  border-radius: var(--a-radius-lg, 18px);
}

.a-tab:focus-visible {
  border-radius: var(--a-radius-sm, 10px);
  outline: 2px solid var(--a-primary-text, var(--primary));
  outline-offset: -3px;
  box-shadow: var(--a-focus-ring, 0 0 0 3px var(--primary-18));
}

@media (prefers-reduced-motion: reduce) {
  .a-tabs > .a-tabs__bar .a-tab,
  .a-tab__icon,
  .a-tab__label {
    transition: none;
  }
  .a-tabs > .a-tabs__bar .a-tab:is(:hover, :active) {
    transform: none !important;
  }
}
@container (max-width: 420px) {
  .a-tab {
    padding-inline: 8px;
    letter-spacing: 0.01em;
  }
}
</style>
