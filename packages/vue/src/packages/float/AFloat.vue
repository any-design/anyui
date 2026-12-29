<template>
  <teleport v-if="mounted" to="body">
    <transition name="a-float-fade">
      <div
        v-if="visible"
        :class="[
          'a-float',
          {
            'a-float--centered': centered,
            'a-float--round': round,
          },
          className || null,
        ]"
        :style="floatStyles"
        role="dialog"
        @click.stop
      >
        <div class="a-float__mask" @click.stop="onClose"></div>
        <div class="a-float__content" :style="contentStyles">
          <slot></slot>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

import { formatStyleSize } from '../../utils';

export default defineComponent({
  name: 'AFloat',
  props: {
    class: {
      type: String,
    },
    top: {
      type: [Number, String],
    },
    visible: {
      type: Boolean,
      default: false,
    },
    zIndex: {
      type: Number,
      default: 1000,
    },
    width: {
      type: [String, Number],
      default: 800,
    },
    padding: {
      type: [String, Number],
    },
    roundRadius: {
      type: [Number, String],
    },
    lockScroll: {
      type: Boolean,
      default: true,
    },
    scrollLockTarget: {
      type: String,
      default: 'html',
    },
    round: {
      type: Boolean,
      default: false,
    },
    centered: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close', 'update:visible'],
  data() {
    return {
      mounted: false,
    };
  },
  computed: {
    className() {
      return this.class;
    },
    defaultRoundRadius() {
      return this.round ? 24 : 4;
    },
    floatStyles() {
      return {
        'z-index': this.zIndex,
      };
    },
    contentStyles() {
      return {
        width: formatStyleSize(this.width),
        'border-radius': formatStyleSize(this.roundRadius || this.defaultRoundRadius),
        ...(this.padding
          ? {
              padding:
                typeof this.padding === 'number' ? formatStyleSize(this.padding) : this.padding,
            }
          : null),
        ...(!this.centered
          ? {
              'margin-top': formatStyleSize(this.top || 96),
            }
          : null),
      };
    },
  },
  watch: {
    visible: {
      handler(v) {
        this.updateScrollLock(v);
        if (!v) {
          this.$emit('close');
        }
      },
    },
  },
  mounted() {
    this.mounted = true;
    if (this.visible) {
      this.updateScrollLock(true);
    }
  },
  beforeUnmount() {
    this.updateScrollLock(false);
  },
  methods: {
    updateScrollLock(locked: boolean) {
      if (!this.lockScroll || typeof document === 'undefined') {
        return;
      }

      const dom = document.querySelector(this.scrollLockTarget);
      if (locked) {
        dom && !dom.classList.contains('scroll-locked') && dom.classList.add('scroll-locked');
      } else {
        dom?.classList.contains('scroll-locked') && dom.classList.remove('scroll-locked');
      }
    },
    onClose() {
      // will be emitted when the float has been closed.
      this.$emit('close');
      // will be emitted when the visibility value changed.
      this.$emit('update:visible', false);
    },
  },
});
</script>

<style lang="scss">
.scroll-locked {
  overflow: hidden;
}

.a-float {
  position: fixed;
  width: 100vw;
  height: 100vh;
  top: 0;
  left: 0;

  &__mask {
    width: 100%;
    height: 100%;
    background: var(--mask);
    position: absolute;
    top: 0;
    left: 0;
    z-index: -1;
    // The content already samples the backdrop. Avoid a second full-screen blur.
  }

  &__content {
    height: max-content;
    background: var(--a-surface, var(--bg-semi-light));
    background-image: var(--a-surface-sheen, none);
    -webkit-backdrop-filter: var(--a-surface-backdrop, none);
    backdrop-filter: var(--a-surface-backdrop, none);
    border: 1px solid var(--a-surface-border-color, transparent);
    margin-left: auto;
    margin-right: auto;
    z-index: 1;
    padding: 16px;
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      var(--a-shadow-lg, 0 1px 12px var(--shadow-w-6));
    box-sizing: border-box;
    position: relative;
  }
}

.a-float--centered {
  display: flex;
  align-items: center;
  justify-content: center;
}

.a-float-fade-enter-active,
.a-float-fade-leave-active {
  transition: opacity var(--anim-duration, 200ms) ease;
}

.a-float-fade-enter-from,
.a-float-fade-leave-to {
  opacity: 0;
}

.a-float-fade-enter-active .a-float__content {
  transition: transform var(--anim-duration, 200ms) var(--a-ease-spring, ease);
}

.a-float-fade-enter-from .a-float__content {
  transform: scale(0.94);
}

@if $anyui-enable-responsive-styles {
  @media screen and (max-width: 767px) {
    .a-float {
      &__content {
        width: 90% !important;
      }
    }
  }
}
</style>
