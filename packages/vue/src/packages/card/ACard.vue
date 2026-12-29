<template>
  <component
    :is="link ? 'a' : 'div'"
    :class="{
      'a-card': true,
      'a-card--has-link': !!link,
      'a-card--clean': clean,
    }"
    :style="cardStyle"
    :href="link || undefined"
  >
    <div v-if="title || $slots.header" class="a-card-header">
      <span class="a-card-header__title">{{ title }}</span>
      <slot name="header"></slot>
    </div>
    <div
      :class="{
        'a-card-body': true,
        'a-card-body--no-header': !title && !$slots.header,
        'a-card-body--no-footer': !$slots.footer,
      }"
    >
      <slot></slot>
    </div>
    <div v-if="$slots.footer" class="a-card-footer" name="footer">
      <slot name="footer"></slot>
    </div>
  </component>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';

export default defineComponent({
  name: 'ACard',
  props: {
    // the title of the card, it not empty, the card will have a default header.
    title: {
      type: String,
      default: '',
    },
    // the width of the card, can be a percentage or a number.
    width: {
      type: [Number, String],
      default: 240,
    },
    // if true, the card will not have any border and padding.
    clean: {
      type: Boolean,
      default: false,
    },
    // if true, the card will be applied with "cursor: pointer" style.
    link: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    const cardStyle = computed(() => ({
      width: typeof props.width === 'number' || /^\d+$/.test(props.width) ? `${props.width}px` : props.width,
    }));

    return {
      cardStyle,
    };
  },
});
</script>

<style lang="scss">
.a-card {
  box-sizing: border-box;
  max-width: 100%;
  height: max-content;
  position: relative;
  // Linked cards keep the same body text color as plain cards.
  color: var(--text);
  font-weight: 500;
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-sm, 0 2px 6px var(--shadow-4));
  border-radius: var(--a-radius-xl, 22px);
  overflow: hidden;
  background: var(--a-surface, var(--bg-bright));
  background-image: var(--a-surface-sheen, none);
  -webkit-backdrop-filter: var(--a-surface-backdrop, none);
  backdrop-filter: var(--a-surface-backdrop, none);
  border: 1px solid var(--a-surface-border-color, var(--line));
  display: block;
  text-decoration: none;
  user-select: none;
  cursor: default;
  > div {
    box-sizing: border-box;
  }
  &-header {
    width: 100%;
    padding: 14px 20px 6px 20px;
    &__title {
      color: var(--text);
      font-size: var(--a-font-size-lg, 16px);
      font-weight: 700;
      width: 100%;
      line-height: 28px;
      overflow-wrap: anywhere;
      letter-spacing: 0.02rem;
    }
  }
  &-body {
    width: 100%;
    height: max-content;
    position: relative;
    padding: 0px 20px 12px 20px;
    font-size: var(--a-font-size, 14px);
    line-height: 1.6;
  }
  &-body--no-header {
    padding-top: 14px;
  }
  &-body--no-footer {
    padding-bottom: 16px;
  }
  &-footer {
    width: 100%;
    height: max-content;
    position: relative;
    padding: 11px 20px 12px 20px;
    font-size: var(--a-font-size-sm, 13px);
    color: var(--text-secondary);

    // inset hairline divider instead of an edge-to-edge border
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 20px;
      right: 20px;
      height: 1px;
      border-radius: 1px;
      background: var(--line);
    }
  }
}
.a-card--has-link {
  cursor: pointer;
  transition:
    transform var(--anim-duration, 200ms) var(--a-ease-spring, ease),
    box-shadow var(--anim-duration, 200ms) ease;
}
.a-card--has-link:hover {
  transform: translateY(-2px);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-lg, 0 12px 24px var(--shadow-8));
}
.a-card--clean {
  .a-card-body {
    padding: 0;
  }
  .a-card-footer {
    padding: 0;

    &::before {
      display: none;
    }
  }
}
</style>
