<template>
  <div
    :class="{
      'a-radio-button-group': true,
      'a-radio-button-group--round': round,
      [`a-radio-button-group--${size}`]: size !== 'default',
      'a-radio-button-group--animated': showBgBlock,
    }"
  >
    <div
      ref="buttonContainer"
      class="a-radio-button-group__buttons"
      role="radiogroup" v-bind="controlAttrs()" @focusout="notifyBlur"
      @keydown="handleKeydown"
    >
      <a-radio-button
        v-for="(item, index) in normalizedItems"
        :key="item.value"
        :item="item"
        :selected="selected === item.value"
        :tabindex="index === tabStop ? 0 : -1"
        @click="handleButtonClicked"
      ></a-radio-button>
      <div class="a-radio-button-group__bg" aria-hidden="true" :style="bgBlockStyles"></div>
    </div>
  </div>
</template>

<script lang="ts">
import { useControlField } from '../formItem/useFieldEvents';
import type { PropType } from 'vue';
import {
  computed,
  defineComponent,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from 'vue';

import type { ARadioGroupItems } from '../radioGroup/types';

import ARadioButton from './ARadioButton.vue';
import type { ARadioButtonGroupSize, ARadioButtonPosition } from './types';

import { moveRadioFocus, radioButtonPosition, radioTabStop } from '../../../../svelte/src/internal/a11y.js';

export default defineComponent({
  name: 'ARadioButtonGroup',
  components: {
    ARadioButton,
  },
  props: {
    // an array includes objects which match the type { label: string, value: string }, it will be rendered as a group of radio button
    items: {
      type: Array as PropType<ARadioGroupItems>,
    },
    // the value of the radio button group, it will be bound to the component.
    modelValue: {
      type: [String, Number],
    },
    // if true, the radio button group will be applied with a rounded border style.
    round: {
      type: Boolean,
      default: false,
    },
    // density of the segmented control.
    size: {
      type: String as PropType<ARadioButtonGroupSize>,
      default: 'default',
      validator: (value: string) => ['small', 'default', 'large'].includes(value),
    },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const buttonContainer = ref<HTMLElement | undefined>();

    const selected = ref<string | number | undefined>(props.modelValue);
    const showBgBlock = ref<boolean>(false);
    const bgBlockPosition = ref<ARadioButtonPosition | undefined>();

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

    const bgBlockStyles = computed(() => {
      if (!bgBlockPosition.value) {
        return {
          opacity: 0,
          transform: 'scale(0.4)',
        };
      }
      return {
        opacity: showBgBlock.value ? 1 : 0,
        transform: `translateX(${bgBlockPosition.value?.left}px) ${
          !showBgBlock.value ? 'scale(0.4)' : 'scale(1)'
        }`,
        width: `${bgBlockPosition.value?.width}px`,
      };
    });

    const handleButtonClicked = ({
      value,
      position,
    }: {
      value: string | number;
      position: ARadioButtonPosition;
    }) => {
      selected.value = value;
      bgBlockPosition.value = position;
      // will be emitted when some button in the group is clicked by user or the value has been cleared.
      emit('update:modelValue', value);
      emit('change', value);
      control.notifyChange();
      showBgBlock.value = true;
    };

    const handleClear = () => {
      selected.value = undefined;
      showBgBlock.value = false;
      emit('update:modelValue', undefined);
      emit('change', undefined);
      bgBlockPosition.value = undefined;
    };
    const control = useControlField(handleClear);

    const syncHighlight = () => {
      const index = normalizedItems.value.findIndex((item) => item.value === selected.value);
      const button = buttonContainer.value?.querySelectorAll<HTMLElement>('.a-radio-button')[index];
      bgBlockPosition.value = radioButtonPosition(button);
      showBgBlock.value = !!bgBlockPosition.value;
    };

    watch(() => props.modelValue, (value) => { selected.value = value; });
    watch([selected, () => props.size, () => props.round, normalizedItems], syncHighlight, { flush: 'post' });

    let resizeObserver: ResizeObserver | undefined;

    onMounted(() => {
      syncHighlight();
      if (typeof ResizeObserver !== 'undefined' && buttonContainer.value) {
        resizeObserver = new ResizeObserver(syncHighlight);
        resizeObserver.observe(buttonContainer.value);
        if (buttonContainer.value.parentElement) resizeObserver.observe(buttonContainer.value.parentElement);
      }
    });

    onUnmounted(() => {
      resizeObserver?.disconnect();
    });

    // the segmented control is a single tab stop; arrows move the selection
    const tabStop = computed(() =>
      radioTabStop(
        normalizedItems.value.map((item) => item.value),
        selected.value,
      ),
    );
    const handleKeydown = (event: KeyboardEvent) =>
      moveRadioFocus(event, buttonContainer.value, '.a-radio-button');

    return {
      handleButtonClicked,
      handleKeydown,
      tabStop,
      bgBlockStyles,
      showBgBlock,
      selected,
      normalizedItems,
      ...control,
      buttonContainer,
    };
  },
});
</script>

<style lang="scss">
// Outer heights follow the shared control scale (32 / 40 / 48px). Horizontal
.a-radio-button-group {
  --a-radio-button-group-pad-y: 4px;
  // shared by the sliding highlight and each button's focus ring; concentric
  // with the group corner
  --a-radio-button-radius: calc(var(--a-control-radius, 14px) - var(--a-radio-button-group-pad-y));
  position: relative;
  width: max-content;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  scroll-padding-inline: 4px;
  overscroll-behavior-inline: contain;
  height: var(--a-control-height, 40px);
  padding: var(--a-radio-button-group-pad-y) 4px;
  box-sizing: border-box;
  border-radius: var(--a-control-radius, 14px);
  background-color: var(--a-surface-control, var(--bg-bright));
  background-image: var(--a-control-sheen, none);
  box-shadow:
    var(--a-surface-highlight, 0 0 #0000),
    var(--a-shadow-sm, 1px 3px 16px var(--shadow-8));

  &__bg {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    pointer-events: none;
    background-color: var(--a-primary-fill, var(--primary));
    box-shadow:
      0 4px 12px -4px color-mix(in srgb, var(--primary) 45%, transparent),
      0 2px 5px var(--shadow-10);
    border-radius: var(--a-radio-button-radius);
    z-index: 1;
  }

  &__buttons {
    position: relative;
    display: flex;
    width: max-content;
    min-width: 100%;
    align-items: stretch;
    height: 100%;
    z-index: 2;
  }

  .a-radio-button {
    flex: 1 0 auto;
    height: 100%;
  }
}

.a-radio-button-group--round {
  --a-radio-button-radius: var(--a-radius-full, 999px);
  padding-inline: 6px;
  border-radius: var(--a-radius-full, 999px);
}

.a-radio-button-group--small {
  --a-radio-button-radius: calc(
    var(--a-control-radius-sm, 10px) - var(--a-radio-button-group-pad-y)
  );
  height: var(--a-control-height-sm, 32px);
  padding-inline: 3px;
  border-radius: var(--a-control-radius-sm, 10px);

  .a-radio-button {
    padding: 0 12px;
    font-size: var(--a-font-size-xs, 12px);
  }

  &.a-radio-button-group--round {
    --a-radio-button-radius: var(--a-radius-full, 999px);
    padding-inline: 4px;
    border-radius: var(--a-radius-full, 999px);
  }
}

.a-radio-button-group--large {
  --a-radio-button-group-pad-y: 5px;
  --a-radio-button-radius: calc(
    var(--a-control-radius-lg, 18px) - var(--a-radio-button-group-pad-y)
  );
  height: var(--a-control-height-lg, 48px);
  padding-inline: 5px;
  border-radius: var(--a-control-radius-lg, 18px);

  .a-radio-button {
    padding: 0 20px;
    font-size: var(--a-font-size-lg, 16px);
  }

  &.a-radio-button-group--round {
    --a-radio-button-radius: var(--a-radius-full, 999px);
    padding-inline: 7px;
    border-radius: var(--a-radius-full, 999px);
  }
}

@media (max-width: 375px) {
  .a-radio-button-group .a-radio-button {
    padding-inline: 6px;
  }
}

.a-radio-button-group--animated {
  .a-radio-button--selected:not(.a-radio-button--disabled) {
    background-color: transparent;
  }
  .a-radio-button-group__bg {
    transition: transform var(--anim-duration, 200ms) var(--a-ease-spring, ease);
  }
}
</style>
