import type { ComputedRef } from 'vue';
import { fieldAttrs, leftField, type FieldLabels } from '../../../../svelte/src/internal/fieldAttrs.js';
import { inject, useAttrs, getCurrentInstance, onMounted, onUnmounted } from 'vue';
import { getCertainParent } from '../../utils';
import type { FormItemEventEmitter } from './bus';

export function useFieldEvents(clear: () => void) {
  const parent = getCertainParent('AFormItem', getCurrentInstance());
  const emitter = parent?.exposed?.emitter as FormItemEventEmitter | undefined;
  onMounted(() => emitter?.on('clear', clear));
  onUnmounted(() => emitter?.off('clear', clear));
  return emitter;
}

export function useFieldAttrs() {
  const item = inject<ComputedRef<FieldLabels> | undefined>('anyui-field-labels', undefined);
  const attrs = useAttrs();
  // useAttrs() is kept current by Vue but is not a reactive dependency.
  return (description?: string) => {
    const native = { ...attrs };
    delete native.class;
    delete native.style;
    return { ...native, ...fieldAttrs(item?.value, native, description) };
  };
}

// Group wrappers own form events. Their individual options must not register
// another clear handler or reuse the wrapper's id.
export function useControlField(clear?: () => void, grouped = false) {
  const labels = inject<ComputedRef<FieldLabels> | undefined>('anyui-field-labels', undefined);
  const attrs = useAttrs();
  const emitter = clear && !grouped ? useFieldEvents(clear) : undefined;
  return {
    controlAttrs: () => grouped ? {} : fieldAttrs(labels?.value, attrs),
    notifyChange: () => emitter?.emit('change'),
    notifyBlur: (event: FocusEvent) => {
      if (leftField(event)) emitter?.emit('blur');
    },
  };
}
