<template>
  <div
    :class="{
      'a-form-item': true,
      'a-form-item--invalid': !isValid,
    }"
  >
    <div class="a-form-item-inner">
      <label v-if="label" ref="labelRef" :id="labelId" :for="$props.for" class="a-form-item-inner__label" @click="focusField" :style="labelStyle">
        <span>{{ label }}</span>
      </label>
      <div class="a-form-item-inner__content">
        <slot></slot>
      </div>
    </div>
    <Transition mode="out-in" name="a-form-item-invalid">
      <div v-if="!isValid" class="a-form-item-invalid">
        <div v-if="label" class="a-form-item-invalid__placeholder" :style="labelStyle"></div>
        <div :id="errorId" role="alert" class="a-form-item-invalid__msg">{{ inValidMessage }}</div>
      </div>
    </Transition>
  </div>
</template>

<script lang="ts">
import { connectFieldLabel, focusField } from '../../../../svelte/src/internal/fieldAttrs.js';
import type { Handler } from 'mitt';
import type { ComputedRef } from 'vue';
import {
  defineComponent,
  getCurrentInstance,
  onMounted,
  onUnmounted,
  ref,
  computed,
  inject,
  provide,
  useId,
  watchPostEffect,
} from 'vue';

import { getCertainParent } from '../../utils';
import type { ClearEventPayload, FormEventEmitter, SetValidEventPayload } from '../form/bus';
import type { FormRuleItem } from '../form/types';

import formItemEventEmitterFactory from './bus';

export default defineComponent({
  name: 'AFormItem',
  props: {
    for: String,
    // prop name in the form data
    prop: {
      type: String,
    },
    // the label text in the form item
    label: {
      type: String,
    },
  },
  setup(props, { expose }) {
    const formParent = getCertainParent('AForm', getCurrentInstance());
    const formEventEmitter = formParent?.exposed?.emitter as FormEventEmitter | undefined;
    const formItemEventEmitter = formItemEventEmitterFactory();

    if (!formEventEmitter) {
      console.warn('[AnyUI][FormItem] Cannot get emitter from parent node.');
    }
    const formattedLabelWidth = formParent?.exposed?.formattedLabelWidth as
      | ComputedRef<string | number>
      | undefined;
    if (!formattedLabelWidth?.value) {
      console.warn('[AnyUI][FormItem] Cannot get label width from parent node.');
    }
    const labelStyle = computed(() => ({
      width: formattedLabelWidth?.value ?? '20%',
    }));

    const isValid = ref(true);
    const inValidMessage = ref('');
    const id = 'a-field-' + useId();
    const labelId = id + '-label';
    const errorId = id + '-error';
    const labelRef = ref<HTMLLabelElement>();
    watchPostEffect((cleanup) => {
      const stop = connectFieldLabel(labelRef.value, id, props.for);
      if (stop) cleanup(stop);
    });
    provide('anyui-field-labels', computed(() => ({
      labelId: props.label ? labelId : undefined,
      errorId: isValid.value ? undefined : errorId,
    })));

    const setValidHandler: Handler<SetValidEventPayload> = (payload) => {
      if (!payload.field || !props.prop || payload.field !== props.prop) {
        return;
      }
      inValidMessage.value = !payload.isValid
        ? payload.message || `${props.prop || 'Unknown form item'} is invalid`
        : '';
      isValid.value = payload.isValid;
    };

    const clearHandler: Handler<ClearEventPayload> = (payload) => {
      if (payload.type === 'all') {
        formItemEventEmitter.emit('clear');
        return;
      }
      if (!props.prop || payload.field !== props.prop) {
        return;
      }
      formItemEventEmitter.emit('clear');
    };

    const formRules = inject<ComputedRef<Record<string, FormRuleItem[]>>>('formRules');

    const currentItemRule = computed(() => {
      if (!formRules) {
        return;
      }
      return formRules.value?.[props.prop || ''];
    });

    const shouldRevalidateOnChange = computed(() =>
      currentItemRule.value?.some((item) => item.triggerType === 'change'),
    );
    const shouldRevalidateOnBlur = computed(() =>
      currentItemRule.value?.some((item) => item.triggerType === 'blur'),
    );

    const handleItemChange = () => {
      if (shouldRevalidateOnChange.value && props.prop)
        formEventEmitter?.emit('revalidateField', props.prop);
    };
    const handleItemBlur = () => {
      if (shouldRevalidateOnBlur.value && props.prop)
        formEventEmitter?.emit('revalidateField', props.prop);
    };

    onMounted(() => {
      // for parent
      formEventEmitter?.on('setValid', setValidHandler);
      formEventEmitter?.on('clear', clearHandler);
      // for child
      formItemEventEmitter.on('change', handleItemChange);
      formItemEventEmitter.on('blur', handleItemBlur);
    });

    onUnmounted(() => {
      formEventEmitter?.off('setValid', setValidHandler);
      formEventEmitter?.off('clear', clearHandler);
    });

    expose({
      emitter: formItemEventEmitter,
    });

    return {
      focusField: (event: MouseEvent) => focusField(event),
      labelStyle,
      labelId,
      errorId,
      labelRef,
      isValid,
      inValidMessage,
    };
  },
});
</script>

<style lang="scss">
.a-form-item {
  width: 100%;
  position: relative;
  margin-bottom: 18px;
  &-inner {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    position: relative;
    &__label {
      flex-shrink: 0;
      box-sizing: border-box;
      padding-right: 12px;
      font-size: var(--a-font-size, 14px);
      font-weight: 500;
      line-height: 20px;
      color: var(--text);
    }
    &__content {
      flex: 1;
      min-width: 0;
    }
  }
  &-invalid {
    margin-top: 6px;
    display: flex;
    &__placeholder {
      flex-shrink: 0;
    }
    &__msg {
      font-size: var(--a-font-size-sm, 13px);
      line-height: 18px;
      color: var(--a-danger-text, var(--danger));
      flex: 1;
    }
  }
}

// phone widths: a fixed label column leaves too little room for the field,
// so labels stack above their controls
@media (max-width: 480px) {
  .a-form-item-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;

    &__label {
      // overrides the inline label width from `labelWidth`
      width: auto !important;
      padding-right: 0;
    }
  }

  .a-form-item-invalid__placeholder {
    display: none;
  }
}

.a-form-item--invalid {
  .a-form-item-inner {
    &__content {
      input {
        border: 1px solid var(--danger) !important;
      }
    }
  }
}

.a-form-item:last-of-type {
  margin-bottom: 0;
}

// invalid fields get a danger ring instead of the primary one
.a-form-item--invalid {
  .a-input__inner,
  .a-textarea__inner {
    border-color: var(--danger-75, var(--danger));
  }

  .a-input__inner:focus,
  .a-textarea__inner:focus {
    border-color: var(--danger-75, var(--danger));
    box-shadow:
      var(--a-surface-highlight, 0 0 #0000),
      0 0 0 3px color-mix(in srgb, var(--danger) 16%, transparent);
  }
}

.a-form-item-invalid-enter-active,
.a-form-item-invalid-leave-active {
  transition: transform var(--anim-duration-quick, 100ms) var(--a-ease-soft, ease-out);
}
.a-form-item-invalid-enter-to {
  opacity: 1;
  transform: translateY(0px) scaleY(1);
}
.a-form-item-invalid-enter-from,
.a-form-item-invalid-leave-to {
  opacity: 0;
  transform: translateY(-20px) scaleY(0);
}
</style>
