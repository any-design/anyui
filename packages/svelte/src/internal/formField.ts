import { getContext, onDestroy } from 'svelte';
import type { Readable } from 'svelte/store';

import type { FieldLabels } from './fieldAttrs.js';

interface FormItem extends FieldLabels {
  clearSignalStore: Readable<number>;
  notifyChange(): void;
  notifyBlur(): void;
}

export function useFormField(clear: () => void) {
  const form = getContext<FormItem | undefined>('anyui-form-item');
  let previous: number | undefined;
  const unsubscribe = form?.clearSignalStore.subscribe((signal) => {
    if (previous !== undefined && signal > previous) clear();
    previous = signal;
  });
  onDestroy(() => unsubscribe?.());
  return form;
}
