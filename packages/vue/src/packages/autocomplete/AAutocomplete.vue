<template>
  <div :style="$attrs.style as StyleValue" class="a-input a-autocomplete" :class="[$attrs.class, { 'a-input--disabled': disabled }]">
    <input
      v-bind="fieldAttrs()"
      class="a-input__inner"
      type="text"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      :aria-expanded="state.open"
      :aria-controls="state.open ? listId : undefined"
      :aria-activedescendant="state.active < 0 ? undefined : listId + '-' + state.active"
      :value="text"
      :disabled="disabled"
      :readonly="readonly"
      @focus="search"
      @click="search"
      @input="input"
      @blur="blur"
      @keydown="menu.keydown($event, props, select)"
      @compositionstart="menu.composition(true)"
      @compositionend="compositionEnd"
    />
    <div v-if="state.open" ref="popup" class="a-autocomplete__popup">
      <div
        :id="listId"
        role="listbox"
        :aria-label="suggestionsLabel"
        :aria-busy="state.status === 'loading'"
      >
        <div
          v-for="(item, index) in state.items"
          :id="listId + '-' + index"
          :key="index"
          role="option" tabindex="-1"
          :aria-selected="state.active === index"
          @mousedown.prevent
          @click="select(item)"
        >
          {{ item }}
        </div>
      </div>
      <div v-if="state.status !== 'ready'" role="status">{{ statusText }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StyleValue } from 'vue';
import { computed, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue';
import {
  closedSuggestions,
  createSuggestions,
} from '../../../../svelte/src/internal/autocomplete.js';
import { positionListbox, revealOption } from '../../../../svelte/src/internal/listbox.js';
import { useFieldAttrs, useFieldEvents } from '../formItem/useFieldEvents';

defineOptions({ name: 'AAutocomplete', inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    options?: readonly string[];
    fetchSuggestions?: (query: string, signal: AbortSignal) => Promise<readonly string[]>;
    minLength?: number;
    disabled?: boolean;
    readonly?: boolean;
    suggestionsLabel?: string;
    loadingText?: string;
    emptyText?: string;
    errorText?: string;
  }>(),
  {
    suggestionsLabel: 'Suggestions',
    loadingText: 'Loading…',
    emptyText: 'No suggestions',
    errorText: 'Unable to load suggestions',
  },
);
const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [value: string];
  select: [value: string];
  blur: [event: FocusEvent];
}>();
const listId = 'anyui-options-' + useId();
const popup = ref<HTMLElement>();
const text = ref(props.modelValue ?? '');
let committed = text.value;
const state = shallowRef(closedSuggestions);
const menu = createSuggestions((next) => {
  state.value = next;
});
const statusText = computed(() =>
  state.value.status === 'loading'
    ? props.loadingText
    : state.value.status === 'error'
      ? props.errorText
      : props.emptyText,
);
const fieldAttrs = useFieldAttrs();
const form = useFieldEvents(() => {
  menu.close();
  update('');
  commit(false);
});
function update(value: string) {
  if (text.value === value) return;
  text.value = value;
  emit('update:modelValue', value);
}
function commit(validate = true) {
  if (text.value === committed) return;
  committed = text.value;
  emit('change', committed);
  if (validate) form?.emit('change');
}
function search() {
  menu.search(text.value, props);
}
function input(event: Event) {
  update((event.target as HTMLInputElement).value);
  search();
}
function compositionEnd(event: CompositionEvent) {
  menu.composition(false);
  if (event.target === document.activeElement) input(event);
}
function select(value: string) {
  menu.close();
  update(value);
  commit();
  emit('select', value);
}
function blur(event: FocusEvent) {
  menu.composition(false);
  menu.close();
  commit();
  emit('blur', event);
  form?.emit('blur');
}
watch(
  () => props.modelValue,
  (value) => {
    if ((value ?? '') === text.value) return;
    committed = text.value = value ?? '';
    if (state.value.open) search();
  },
);
watch(
  () => [props.options, props.fetchSuggestions, props.minLength, props.disabled, props.readonly],
  () => {
    if (state.value.open) menu.search(text.value, props, true);
  },
);
watch(
  popup,
  (node, _, cleanup) => {
    if (node) {
      const stop = positionListbox(node);
      if (stop) cleanup(stop);
    }
  },
  { flush: 'post' },
);
watch(
  () => state.value.active,
  (index) => revealOption(popup.value, index),
  { flush: 'post' },
);
onBeforeUnmount(menu.close);
</script>

<style lang="scss">
.a-autocomplete {
  min-width: 0;
  .a-input__inner {
    height: 100%;
  }
  // matches AInput's readonly surface
  .a-input__inner:read-only:not(:disabled) {
    background: var(--bg-readonly);
  }
  // same floating surface recipe as the select dropdown, so it follows
  // dark mode and liquid glass through the shared surface tokens
  &__popup {
    position: absolute;
    z-index: 3000;
    inset: calc(100% + 6px) 0 auto;
    margin: 0;
    box-sizing: border-box;
    padding: 6px;
    max-height: 264px;
    overflow: auto;
    overscroll-behavior: contain;
    border: 1px solid var(--a-surface-border-color, transparent);
    border-radius: var(--a-radius, 14px);
    color: var(--text);
    background: var(--a-surface, var(--bg-bright));
    background-image: var(--a-surface-sheen, none);
    -webkit-backdrop-filter: var(--a-surface-backdrop, none);
    backdrop-filter: var(--a-surface-backdrop, none);
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      var(--a-shadow-md, 0 6px 20px var(--shadow-8));
    font: inherit;
    font-size: var(--a-font-size, 14px);
    &[popover] {
      position: fixed;
      inset: auto;
    }
    // shared floating-menu row: 36px tall
    [role='option'],
    [role='status'] {
      padding: 8px 12px;
      line-height: 20px;
      overflow-wrap: anywhere;
    }
    [role='option'] {
      color: var(--text);
      cursor: pointer;
      user-select: none;
      border-radius: var(--a-radius-sm, 10px);
      transition:
        background-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out),
        color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out);
      & + [role='option'] {
        margin-top: 2px;
      }
      &:hover {
        background: var(--a-item-hover-bg, var(--bg-semi-dark));
      }
      // keyboard-active option
      &[aria-selected='true'] {
        background: var(--a-item-selected-bg, var(--primary-12));
        color: var(--a-item-selected-color, var(--primary));
        box-shadow:
          var(--a-item-selected-highlight, 0 0 #0000),
          var(--a-item-selected-shadow, 0 0 #0000);
      }
    }
    [role='status'] {
      color: var(--text-secondary, var(--text));
      font-size: var(--a-font-size-sm, 13px);
      text-align: center;
    }
  }
}
@media (prefers-reduced-motion: no-preference) {
  .a-autocomplete__popup {
    transform-origin: top center;
    animation: a-autocomplete-in var(--anim-duration, 200ms) var(--a-ease-spring, ease-out) both;
  }
}
@keyframes a-autocomplete-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}
@media (pointer: coarse) {
  .a-input.a-autocomplete {
    height: max(48px, var(--comp-height--default));
    .a-input__inner {
      font-size: 1rem;
    }
    .a-autocomplete__popup [role='option'] {
      min-height: 48px;
      display: flex;
      align-items: center;
      box-sizing: border-box;
    }
  }
}
</style>
