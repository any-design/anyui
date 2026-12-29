<template>
  <div
    :class="[
      'a-pagination',
      `a-pagination--shape-${shape}`,
      { 'a-pagination--animated': animated, 'a-pagination--shown': shown },
    ]"
  >
    <button
      type="button"
      aria-label="Previous page"
      :disabled="shouldDisablePrev"
      :class="[
        'a-pagination__guide',
        'a-pagination__prev',
        { 'a-pagination__guide--disable': shouldDisablePrev },
      ]"
      @click="handlePrevClicked"
    >
      <Icon :icon="prevIcon" />
    </button>
    <div ref="pagesRef" class="a-pagination__pages">
      <div aria-hidden="true" class="a-pagination__indicator" :style="indicatorStyle">
        <span>{{ currentPage }}</span>
      </div>
      <template v-for="page in displayList" :key="page">
        <button
          v-if="typeof page === 'number'"
          type="button"
          :class="['a-pagination__page', { 'a-pagination__page--selected': page === currentPage }]"
          :aria-current="page === currentPage ? 'page' : undefined"
          :data-value="page"
          @click="handlePageClicked(page)"
        ><span>{{ page }}</span></button>
        <span v-else aria-hidden="true" class="a-pagination__page a-pagination__page--disabled">…</span>
      </template>
    </div>
    <button
      type="button"
      aria-label="Next page"
      :disabled="shouldDisableNext"
      :class="[
        'a-pagination__guide',
        'a-pagination__next',
        { 'a-pagination__guide--disable': shouldDisableNext },
      ]"
      @click="handleNextClicked"
    >
      <Icon :icon="nextIcon" />
    </button>
  </div>
</template>

<script lang="ts">
import type { IconifyIcon } from '@iconify/vue';
import { Icon } from '@iconify/vue';
import type { CSSProperties, PropType } from 'vue';
import { defineComponent } from 'vue';

import { currentPage, pageCount, paginationPages, revealCurrent } from '../../../../svelte/src/internal/pagination.js';
import type { PaginationMeta, PaginationShape } from './types';

export default defineComponent({
  components: {
    Icon,
  },
  props: {
    pagination: {
      type: Object as PropType<PaginationMeta>,
    },
    // how many page button should show on each side of the current page
    siblingCount: {
      type: Number,
      default: 1,
    },
    boundaryCount: {
      type: Number,
      default: 1,
    },
    prevIcon: {
      type: [String, Object] as PropType<string | IconifyIcon>,
      default: 'uil:angle-left',
    },
    nextIcon: {
      type: [String, Object] as PropType<string | IconifyIcon>,
      default: 'uil:angle-right',
    },
    shape: {
      type: String as PropType<PaginationShape>,
      default: 'rounded',
    },
  },
  emits: ['change', 'update:pagination'],
  data() {
    return {
      observer: undefined as ResizeObserver | undefined,
      frame: 0,
      animated: false,
      shown: false,
      indicatorStyle: { opacity: 0 } as CSSProperties,
    };
  },
  computed: {
    currentPage() {
      return currentPage(this.totalPages, this.pagination?.current);
    },
    totalPages() {
      return pageCount(this.pagination?.total ?? 0, this.pagination?.pageSize ?? 0);
    },
    displayList() {
      return paginationPages(this.totalPages, this.currentPage, this.siblingCount, this.boundaryCount);
    },
    shouldDisablePrev() {
      return this.currentPage <= 1;
    },
    shouldDisableNext() {
      return this.currentPage >= this.totalPages;
    },
  },
  watch: {
    displayList() {
      this.$nextTick(this.updateIndicator);
    },
    shape() {
      this.$nextTick(this.updateIndicator);
    },
  },
  mounted() {
    this.updateIndicator();
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.updateIndicator());
      this.observer.observe(this.$refs.pagesRef as HTMLElement);
    }
    // enable the transition on the next tick so the first position set
    // (which runs without the animated flag) does not slide from 0
    this.frame = requestAnimationFrame(() => {
      this.animated = true;
    });
  },
  beforeUnmount() {
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
  },
  methods: {
    emitPaginationChange(pagination: Partial<PaginationMeta>) {
      this.$emit('update:pagination', pagination);
      this.$emit('change', pagination);
    },
    handlePrevClicked() {
      this.emitPaginationChange({
        ...this.pagination,
        current: Math.max(1, this.currentPage - 1),
      });
    },
    handleNextClicked() {
      this.emitPaginationChange({
        ...this.pagination,
        current: Math.min(this.totalPages, this.currentPage + 1),
      });
    },
    handlePageClicked(page: number) {
      this.emitPaginationChange({
        ...this.pagination,
        current: page,
      });
    },
    updateIndicator() {
      const container = this.$refs.pagesRef as HTMLElement | undefined;
      if (!container) return;
      const selected = container.querySelector<HTMLElement>('.a-pagination__page--selected');
      if (!selected) {
        this.indicatorStyle = { opacity: 0 };
        this.shown = false;
        return;
      }
      revealCurrent(container);
      const left = selected.offsetLeft;
      const width = selected.offsetWidth;
      this.indicatorStyle = {
        opacity: 1,
        transform: `translateX(${left}px)`,
        width: `${width}px`,
      };
      this.shown = true;
    },
  },
});
</script>

<style lang="scss">
@mixin inline-center() {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

$regular-size: 32px;

$indicator-squircle-clip: polygon(
  100% 50%, 99.1562% 75.4375%, 96.5312% 85.3438%, 92.0312% 92.0312%, 85.3438% 96.5312%,
  75.4375% 99.1562%, 50% 100%, 24.5625% 99.1562%, 14.6563% 96.5312%, 7.96875% 92.0312%,
  3.46875% 85.3438%, 0.84375% 75.4375%, 0% 50%, 0.84375% 24.5625%, 3.46875% 14.6563%,
  7.96875% 7.96875%, 14.6563% 3.46875%, 24.5625% 0.84375%, 50% 0%, 75.4375% 0.84375%,
  85.3438% 3.46875%, 92.0312% 7.96875%, 96.5312% 14.6563%, 99.1562% 24.5625%
);

.a-pagination {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  max-width: 100%;
  min-width: 0;
  position: relative;
  font-size: var(--a-font-size, 14px);
  font-variant-numeric: tabular-nums;

  button {
    font-family: inherit;
    font-size: inherit;
    font-variant-numeric: inherit;
    background: transparent;
    border: 0;
    padding: 0;
    color: inherit;

    &:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 1px;
    }
  }

  button.a-pagination__guide {
    flex: 0 0 $regular-size;
    height: $regular-size;
    color: var(--text);
    cursor: pointer;
    @include inline-center();
    transition: opacity var(--anim-duration-quick, 100ms) ease,
      transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease);
    font-size: 20px;
    line-height: $regular-size;
    position: relative;

    svg {
      width: 20px;
      height: 20px;
      line-height: 100%;
      @include inline-center();
    }
  }

  &__guide:hover {
    opacity: 0.75;
  }

  &__guide:active {
    opacity: 0.6;
    transform: scale(0.96);
  }

  &__guide:disabled {
    transition: none;
    opacity: var(--a-disabled-opacity, 0.45);
    cursor: not-allowed;
    transform: none;
  }

  &__pages {
    @include inline-center();
    justify-content: flex-start;
    position: relative;
    min-width: 0;
    padding: 4px 0;
    margin: -4px 0;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
  }

  &__indicator {
    position: absolute;
    top: 4px;
    left: 0;
    height: $regular-size;
    width: $regular-size;
    z-index: 1;
    opacity: 0;
    pointer-events: none;
    background: linear-gradient(135deg, var(--a-secondary-fill), var(--a-primary-fill));
    box-shadow: 0 4px 12px -4px color-mix(in srgb, var(--primary) 45%, transparent),
      2px 2px 6px var(--shadow-8);
    border-radius: var(--a-radius-sm, 10px);
    will-change: transform;

    > span {
      @include inline-center();
      width: 100%;
      height: $regular-size;
      line-height: $regular-size;
      color: var(--text-btn);
      font-weight: 600;
      opacity: 0;
    }
  }

  &--shown &__indicator > span {
    opacity: 1;
  }

  &--animated &__indicator {
    transition: transform var(--anim-duration, 200ms) var(--a-ease-spring, ease),
      width var(--anim-duration, 200ms) var(--a-ease-spring, ease),
      opacity var(--anim-duration-quick, 120ms) ease;
  }

  &--shape-rounded &__indicator {
    border-radius: var(--a-radius-sm, 10px);
    clip-path: none;
  }

  &--shape-squircle &__page--selected,
  &--shape-squircle &__indicator {
    border-radius: 0;
    clip-path: $indicator-squircle-clip;
  }

  &--shape-circle &__page,
  &--shape-circle &__indicator {
    border-radius: 50%;
    clip-path: none;
  }

  &__page {
    @include inline-center();
    height: $regular-size;
    flex: 1 1 $regular-size;
    min-width: min-content;
    cursor: pointer;
    margin: 0 2px;
    transition: opacity var(--anim-duration-quick, 100ms) ease,
      color var(--anim-duration-quick, 100ms) ease,
      transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease),
      background-color var(--anim-duration-quick, 100ms) ease;
    line-height: 32px;
    position: relative;
    border-radius: var(--a-radius-sm, 10px);

    span {
      @include inline-center();
      box-sizing: border-box;
      min-width: 24px;
      height: $regular-size;
      padding: 0 3px;
      position: relative;
      z-index: 2;
      color: var(--text);
      transition: color var(--anim-duration-quick, 100ms) ease;
    }
  }

  &__page::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    background: transparent;
    opacity: 0;
    transition: opacity var(--anim-duration-quick, 100ms) ease,
      transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease);
  }

  &__page:hover {
    opacity: 1;
    transform: translateY(-1px);
  }

  &__page:hover::before {
    opacity: 1;
    background: var(--a-item-hover-bg, var(--bg-hover));
  }

  &__page:active {
    transform: scale(0.96);
  }

  &__page--selected {
    cursor: default;
    font-weight: 600;
  }

  &--shown &__page--selected span {
    opacity: 0;
  }

  &:not(&--shown) &__page--selected {
    background: var(--a-primary-fill, var(--primary));
    span { color: var(--text-btn); }
  }

  &__page--selected::before {
    opacity: 0;
    transition: none;
  }

  &__page--selected:hover {
    transform: scale(1.03);
  }

  &__page--selected:hover::before {
    opacity: 0;
  }

  &__page--selected:active {
    transform: none;
    transition: none;
  }

  &__page--disabled {
    flex-basis: 22px;
    cursor: default;
  }

  &__page--disabled:hover {
    opacity: 1;
    transform: none;
    transition: none;
  }

  &__page--disabled:hover::before {
    opacity: 0;
  }

  &__page--disabled:active {
    transform: none;
    transition: none;
  }
}

// narrow screens: tighten page spacing so a full page window still fits a
// phone-width row (the indicator follows the measured button positions)
@media (max-width: 480px) {
  .a-pagination__page {
    margin: 0 1px;
  }
}
</style>
