<template>
  <div
    :class="{
      'a-form': true,
      'a-form--inline': layout === 'inline',
    }"
  >
    <slot></slot>
  </div>
</template>

<script lang="ts">
import {
  defineComponent,
  computed,
  provide,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
} from 'vue';
import type { PropType } from 'vue';

import { createValidation, normalizeRules } from '../../../../svelte/src/internal/validation.js';

import { formatStyleSize } from '../../utils';

import formEventEmitterFactory from './bus';
import type { FormRuleItem } from './types';

export default defineComponent({
  name: 'AForm',
  props: {
    // form values which will be bound to this component
    modelValue: {
      type: Object as PropType<Record<string, any>>,
    },
    // a validation rules which can be used in async-validator
    rules: {
      type: Object as PropType<Record<string, FormRuleItem[]>>,
    },
    // layout type of the component, can be 'default' or 'inline'
    layout: {
      type: String as PropType<'default' | 'inline'>,
      default: 'default',
    },
    // the width of the label. can be percentage or number.
    labelWidth: {
      type: [String, Number],
      default: '20%',
    },
  },
  setup(props, { expose }) {
    const rules = computed(() => normalizeRules(props.rules));
    provide('formRules', rules);
    const emitter = formEventEmitterFactory();
    const formattedLabelWidth = computed(() => formatStyleSize(props.labelWidth));
    const validation = createValidation((updates) => {
      for (const [field, state] of Object.entries(updates)) {
        emitter.emit('setValid', { field, ...state });
      }
    });
    const validate = () => validation.validate(props.modelValue, rules.value);
    const validateField = (field: string) => validation.validate(props.modelValue, rules.value, field);

    const clearField = async (field: string) => {
      emitter.emit('clear', {
        type: 'specific',
        field,
      });
      clearValidation(field);
    };
    const clearFields = async () => {
      emitter.emit('clear', {
        type: 'all',
      });
      clearValidation();
    };
    const clearValidation = async (field?: string) => {
      validation.clear(rules.value, field);
    };

    // A child can emit its model update and validation event in the same tick.
    const revalidateField = async (field: string) => {
      await nextTick();
      await validateField(field);
    };

    onBeforeMount(() => {
      emitter.on('revalidateField', revalidateField);
    });

    onBeforeUnmount(() => {
      emitter.off('revalidateField', revalidateField);
    });

    // exposed methods and values
    const exposed = {
      // the event bus of the form.
      emitter,
      // the formatted label width of the form.
      formattedLabelWidth,
      // a method to validate all the form items by rules.
      validate,
      // a method to validate a single form item by rule.
      validateField,
      // a method to clear the value of some form item.
      clearField,
      // a method to clear all the values.
      clearFields,
      // a method to clear the validation states.
      clearValidation,
    };

    expose(exposed);

    return exposed;
  },
});
</script>

<style lang="scss">
.a-form {
  width: 100%;
  position: relative;
}

// inline items share a row and wrap onto new rows when there is no room,
// instead of squeezing fields below a usable width
.a-form--inline {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 12px;

  .a-form-item {
    margin: 0;
    flex: 1 1 200px;
    min-width: 0;
  }

  .a-form-item-inner__label,
  .a-form-item-invalid__placeholder {
    // labels size to their text in a row of fields (overrides `labelWidth`)
    width: auto !important;
    white-space: nowrap;
  }

  .a-form-item-invalid__placeholder {
    display: none;
  }
}
</style>
