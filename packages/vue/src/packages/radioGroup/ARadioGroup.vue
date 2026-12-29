<template>
  <div ref="root" class="a-radio-group" role="radiogroup" v-bind="controlAttrs()" @focusout="notifyBlur" @keydown="handleKeydown">
    <a-radio
      v-for="(item, index) in normalizedItems"
      :key="item.value"
      :label="item.label"
      :checked="selected === item.value"
      :tabindex="index === tabStop ? 0 : -1"
      @change="() => handleItemChange(item)"
    ></a-radio>
  </div>
</template>

<script lang="ts">
import { useControlField } from '../formItem/useFieldEvents';
import type { PropType } from 'vue';
import {
  computed,
  defineComponent,
  ref,
  watch,
} from 'vue';

import { moveRadioFocus, radioTabStop } from '../../../../svelte/src/internal/a11y.js';
import ARadio from '../radio';

import type { ARadioGroupItem, ARadioGroupItems } from './types';

export default defineComponent({
  name: 'ARadioGroup',
  components: {
    ARadio,
  },
  props: {
    // an array includes objects which match the type { label: string, value: string }, it will be rendered as a group of radio
    items: {
      type: Array as PropType<ARadioGroupItems>,
    },
    // the value of the radio group, it will be bound to the component.
    modelValue: {
      type: [String, Number],
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const selected = ref<string | number | undefined>(props.modelValue);
    const root = ref<HTMLElement>();

    const normalizeLabel = (label: unknown, fallback: string | number) => {
      if (typeof label === 'string' || typeof label === 'number') {
        return label;
      }
      if (label && typeof label === 'object') {
        const record = label as Record<string, unknown>;
        const lang =
          typeof document !== 'undefined' && document.documentElement.dataset.lang === 'zh'
            ? 'zh'
            : 'en';
        const candidate = record[lang] ?? record.en ?? record.zh ?? record.text ?? record.name ?? fallback;
        if (typeof candidate === 'string' || typeof candidate === 'number') {
          return candidate;
        }
      }
      return fallback;
    };

    const normalizedItems = computed(() =>
      (props.items ?? []).map((item) => ({
        ...item,
        label: normalizeLabel(item.label, item.value),
      })),
    );

    watch(
      () => props.modelValue,
      (value) => {
        selected.value = value;
      },
      { immediate: true },
    );

    const handleItemChange = (item: ARadioGroupItem) => {
      selected.value = item.value;
      // will be emitted when the value is changed or be cleared.
      emit('update:modelValue', item.value);
      emit('change', item.value);
      control.notifyChange();
    };

    const handleClear = () => {
      selected.value = undefined;
      emit('update:modelValue', undefined);
      emit('change', undefined);
    };
    const control = useControlField(handleClear);

    // a radio group is a single tab stop; arrows move the selection
    const tabStop = computed(() =>
      radioTabStop(
        normalizedItems.value.map((item) => item.value),
        selected.value,
      ),
    );
    const handleKeydown = (event: KeyboardEvent) => moveRadioFocus(event, root.value, '.a-radio');

    return {
      ...control,
      root,
      selected,
      tabStop,
      normalizedItems,
      handleItemChange,
      handleKeydown,
    };
  },
});
</script>

<style lang="scss">
.a-radio-group {
  display: flex;
  flex-wrap: wrap;
  .a-radio {
    margin-right: 16px;
  }
  .a-radio:last-child {
    margin-right: 0;
  }
}
</style>
