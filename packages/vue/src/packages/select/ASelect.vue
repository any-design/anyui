<template>
  <div
    :class="['a-select__wrapper', $attrs.class, { 'a-select__wrapper--round': round }]"
    :style="[{ width: formattedWidth }, $attrs.style as StyleValue]"
  >
    <div
      class="a-input a-select__inner a-input--has-postfix"
      :class="{
        'a-input--small': size === 'small',
        'a-input--large': size === 'large',
        'a-input--round': round,
        'a-input--disabled': disabled,
      }"
    >
      <input
        ref="control"
        v-bind="fieldAttrs(multiple && state.chosen.length ? dropdownId + '-tags' : undefined)"
        class="a-select a-input__inner"
        role="combobox"
        readonly
        autocomplete="off"
        :value="state.text"
        :disabled="disabled"
        :placeholder="multiple && state.chosen.length ? '' : placeholder"
        :aria-label="label()"
        :aria-expanded="expanded"
        :aria-controls="expanded ? dropdownId : undefined"
        :aria-activedescendant="expanded ? dropdownId + '-' + active : undefined"
        @click="move(expanded ? -1 : Math.max(0, state.first))"
        @keydown="keydown"
        @blur="blur"
      />
      <div class="a-input__postfix">
        <Icon class="a-select__icon" :class="{ 'a-select__icon--expanded': expanded }" :icon="expandIcon" />
      </div>
      <div v-if="multiple && state.chosen.length" :id="dropdownId + '-tags'" class="a-select__tags">
        <span v-for="item in state.chosen" :key="item.value" class="a-select__tag">
          <span class="a-select__tag-text">{{ item.text }}</span>
          <button
            class="a-select__tag-close"
            type="button"
            tabindex="-1"
            :disabled="disabled"
            :aria-label="`Remove ${item.text}`"
            @mousedown.prevent
            @click="choose(item.value)"
          >
            <Icon icon="ic:round-close" />
          </button>
        </span>
      </div>
    </div>
    <div
      v-if="expanded" ref="popup" :id="dropdownId" class="a-select-dropdown__wrapper" role="listbox" tabindex="-1"
      :aria-label="label()" :aria-multiselectable="multiple || undefined" @mousedown.prevent
    >
      <div class="a-select-dropdown">
        <div
          v-for="(item, index) in items"
          :id="dropdownId + '-' + index"
          :key="item.value"
          class="a-select-dropdown__item"
          :class="{
            'a-select-dropdown__item--selected': state.selected.has(item.value),
            'a-select-dropdown__item--active': index === active,
          }"
          role="option" tabindex="-1"
          :aria-selected="state.selected.has(item.value)"
          @click="choose(item.value)"
        >
          <span class="a-select-dropdown__item-text">{{ item.text }}</span>
          <Icon v-if="multiple && state.selected.has(item.value)" class="a-select-dropdown__item-check" icon="ic:round-check" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon, type IconifyIcon } from '@iconify/vue';
import { type StyleValue, computed, ref, useAttrs, useId, watch } from 'vue';
import { positionListbox, revealOption } from '../../../../svelte/src/internal/listbox.js';
import { selectKeydown, selectState } from '../../../../svelte/src/internal/select.js';
import { useFieldAttrs, useFieldEvents } from '../formItem/useFieldEvents';
import type { ASelectItems } from './types';

defineOptions({ name: 'ASelect', inheritAttrs: false });

type Value = string | number;
type Selection = Value | Value[] | null | undefined;
const props = withDefaults(defineProps<{
  width?: string | number;
  size?: string;
  round?: boolean;
  modelValue?: Selection;
  multiple?: boolean;
  placeholder?: string;
  disabled?: boolean;
  items?: ASelectItems;
  expandIcon?: string | IconifyIcon;
}>(), {
  width: '100%',
  size: 'default',
  modelValue: '',
  placeholder: '',
  items: () => [],
  expandIcon: 'ic:outline-expand-more',
});
const emit = defineEmits<{
  'update:modelValue': [value: Selection];
  change: [value: Selection];
  blur: [event: FocusEvent];
}>();
const attrs = useAttrs();
const label = () => String(attrs['aria-label'] || props.placeholder || 'Select');
const formattedWidth = computed(() => typeof props.width === 'number' ? props.width + 'px' : props.width);
const dropdownId = 'a-select-dropdown-' + useId();
const popup = ref<HTMLElement>();
const control = ref<HTMLInputElement>();
const active = ref(-1);
const selected = ref<Selection>(props.modelValue);
const state = computed(() => selectState(props.items, selected.value, props.multiple));
const expanded = computed(() => !props.disabled && active.value >= 0 && active.value < props.items.length);
const fieldAttrs = useFieldAttrs();
const form = useFieldEvents(() => {
  move(-1);
  selected.value = props.multiple ? [] : undefined;
  emit('update:modelValue', selected.value);
  emit('change', selected.value ?? '');
});
function move(index: number) {
  active.value = !props.disabled && index < props.items.length ? index : -1;
}
function choose(key: Value) {
  if (props.disabled) return;
  const next = state.value.toggle(key);
  selected.value = next;
  if (!props.multiple) move(-1);
  control.value?.focus({ preventScroll: true });
  emit('update:modelValue', next);
  emit('change', next);
  form?.emit('change');
}
function keydown(event: KeyboardEvent) {
  const last = state.value.chosen.at(-1);
  selectKeydown(event, active.value, props.items.length, state.value.first, move,
    (index) => choose(props.items[index].value),
    props.multiple && last ? () => choose(last.value) : undefined);
}
function blur(event: FocusEvent) {
  move(-1);
  emit('blur', event);
  form?.emit('blur');
}
watch(() => props.modelValue, (value) => { selected.value = value; });
watch(expanded, (open) => { if (!open) move(-1); });
watch(popup, (node, _, cleanup) => {
  if (!node) return;
  const stop = positionListbox(node);
  if (stop) cleanup(stop);
}, { flush: 'post' });
watch(active, (index) => revealOption(popup.value, index), { flush: 'post' });
</script>

<style lang="scss">
.a-select__wrapper {
  display: inline-block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  position: relative;
  vertical-align: top;

  .a-select {
    cursor: pointer;
    text-overflow: ellipsis;
  }
  .a-select__tags {
    position: absolute;
    inset: 0 38px 0 12px;
    display: flex;
    align-items: center;
    gap: 4px;
    overflow: hidden;
    pointer-events: none;
  }
  .a-select__tag {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    height: 24px;
    padding-left: 8px;
    border-radius: var(--a-radius-full, 999px);
    background: var(--primary-12);
    color: var(--a-item-selected-color, var(--primary));
    font-size: var(--a-font-size-xs, 12px);
    font-weight: 600;
    white-space: nowrap;
    user-select: none;
  }
  .a-select__tag-text {
    text-overflow: ellipsis;
    overflow: hidden;
  }
  .a-select__tag-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    border-radius: inherit;
    background: transparent;
    cursor: pointer;
    pointer-events: auto;
    transition: background-color var(--anim-duration-quick, 120ms) ease;
    svg { width: 14px; height: 14px; }
    &:hover:enabled { background: var(--primary-12); }
    &:disabled { cursor: not-allowed; }
  }
  .a-input--disabled .a-select__tags { opacity: var(--a-disabled-opacity, 0.45); }
  .a-select__inner .a-input__postfix {
    pointer-events: none;
    padding-right: 8px;
    .a-select__icon {
      width: 22px;
      height: 22px;
      color: var(--text-secondary);
      transition: transform var(--anim-duration, 200ms) ease;
    }
    .a-select__icon--expanded { transform: rotate(180deg); }
  }
}
.a-select-dropdown__wrapper {
  position: absolute;
  inset: calc(100% + 6px) 0 auto;
  z-index: 3000;
  box-sizing: border-box;
  max-height: 264px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--a-radius, 14px);
  color: var(--text);
  background: transparent;
  overflow: auto;
  overscroll-behavior: contain;
  box-shadow: var(--a-shadow-md, 2px 5px 12px var(--shadow-8));
  &[popover] {
    position: fixed;
    inset: auto;
  }
  .a-select-dropdown {
    width: 100%;
    border-radius: inherit;
    background: var(--a-surface, var(--bg-semi-light));
    background-image: var(--a-surface-sheen, none);
    -webkit-backdrop-filter: var(--a-surface-backdrop, none);
    backdrop-filter: var(--a-surface-backdrop, none);
    border: 1px solid var(--a-surface-border-color, transparent);
    box-sizing: border-box;
    padding: 6px;
    box-shadow: var(--a-surface-highlight, 0 0 #0000);
    &__item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      // shared floating-menu row: 36px tall
      padding: 8px 12px;
      line-height: 20px;
      font-size: var(--a-font-size, 14px);
      user-select: none;
      border-radius: var(--a-radius-sm, 10px);
      transition: all var(--anim-duration-quick, 120ms) ease;
      cursor: pointer;
    }
    &__item + &__item {
      margin-top: 2px;
    }
    &__item-text { overflow-wrap: anywhere; }
    &__item--active {
      outline: 2px solid var(--primary);
      outline-offset: -2px;
    }
    &__item:hover {
      background: var(--a-item-hover-bg, var(--bg-semi-dark));
      box-shadow: var(--a-item-selected-highlight, 0 0 #0000);
    }
    &__item:active {
      transform: scale(0.98);
    }
    &__item--selected,
    &__item--selected:hover {
      background: var(--a-item-selected-bg, var(--primary-12));
      color: var(--a-item-selected-color, var(--primary));
      box-shadow:
        var(--a-item-selected-highlight, 0 0 #0000), var(--a-item-selected-shadow, 0 0 #0000);
    }
    &__item-check {
      flex-shrink: 0;
      width: 18px;
      height: 18px;
      color: var(--a-item-selected-color, var(--primary));
    }
  }
}
.a-select__wrapper--round .a-select-dropdown__wrapper {
  border-radius: var(--a-radius-lg, 18px);
}
@media (pointer: coarse) {
  .a-select-dropdown__wrapper .a-select-dropdown__item { padding-block: 14px; }
}
</style>
