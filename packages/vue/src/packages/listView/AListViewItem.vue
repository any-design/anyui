<template>
  <div
    :class="[
      'a-list-view-item',
      `a-list-view-item--${itemStyleType}`,
      {
        'a-list-view-item--has-label': hasLabel,
      },
    ]"
    :style="itemStyle"
  >
    <button
      v-if="onClick"
      type="button"
      class="a-list-view-item__action"
      :aria-labelledby="labelId"
      @click="onClick"
    ></button>
    <span v-if="label" :id="labelId" class="a-list-view-item__label">{{ label }}</span>
    <template v-if="label">
      <div class="a-list-view-item__content">
        <slot></slot>
      </div>
    </template>
    <div v-else-if="onClick" :id="labelId" class="a-list-view-item__content">
      <slot></slot>
    </div>
    <template v-else>
      <slot></slot>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ComputedRef, PropType, StyleValue } from 'vue';
import { computed, inject, useId } from 'vue';

import type { AListMenuStyleType } from './types';

const labelId = 'a-list-row-' + useId();
const props = defineProps({
  onClick: Function as PropType<(event: MouseEvent) => void>,
  label: {
    type: String,
  },
});

const listStyleType = inject<ComputedRef<AListMenuStyleType>>('styleType');
const itemStyleType = computed<AListMenuStyleType>(() => listStyleType?.value || 'borderless');
const itemHeight = inject<ComputedRef<string | null>>('itemHeight');

const itemStyle = computed<StyleValue>(() => ({
  ...(itemHeight?.value ? { height: itemHeight.value } : null),
}));

const hasLabel = computed(() => !!props.label);
</script>

<style lang="scss">
.a-list-view-item {
  position: relative;
  display: flex;
  align-items: center;
  font-size: var(--a-font-size, 14px);
  line-height: 1.4;
  box-sizing: border-box;
  border-radius: var(--a-radius-sm, 10px);
  transition: background-color var(--anim-duration-quick, 120ms) ease;
}

.a-list-view-item__action {
  position: absolute;
  inset: 0;
  width: 100%;
  border: 0;
  border-radius: inherit;
  padding: 0;
  background: transparent;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
  }

  // Keep controls in the content independently clickable, outside the row button.
  ~ .a-list-view-item__content :is(button, a[href], input, select, textarea, [tabindex], [contenteditable]) {
    position: relative;
  }
}

.a-list-view-item__content {
  min-width: 0;
  overflow-wrap: anywhere;
}

.a-list-view-item:hover {
  background-color: var(--a-item-hover-bg, var(--bg-hover));
}

.a-list-view-item--has-label {
  justify-content: space-between;
}

.a-list-view-item__label {
  color: var(--text-secondary);
  font-size: var(--a-font-size-sm, 13px);
}

.a-list-view-item--bordered {
  border-radius: 0;
  border-bottom: 1px solid var(--line);
  padding: 10px 14px;
}

.a-list-view-item--bordered:last-child {
  border-bottom: none;
}

.a-list-view-item--deep {
  padding: 4px 16px;
  border-radius: var(--a-radius, 14px);
  background-color: var(--a-surface, var(--bg-bright));
  box-shadow: var(--a-shadow-xs, 0 1px 3px var(--shadow-4));
  margin-bottom: 12px;
}

.a-list-view-item--deep:last-child {
  margin-bottom: 0;
}
</style>
