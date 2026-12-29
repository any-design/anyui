import { createContext, useContext, useEffect, useRef } from 'react';

import { fieldAttrs, leftField } from '../../svelte/src/internal/fieldAttrs.js';

type FormItemContextValue = {
  labelId?: string;
  errorId?: string;
  field?: string;
  clearSignal: number;
  notifyChange: () => void;
  notifyBlur: () => void;
};

export const FormItemContext = createContext<FormItemContextValue | undefined>(undefined);

export function useFieldClear(signal: number | undefined, clear: () => void) {
  const previous = useRef(signal);
  useEffect(() => {
    if (signal && signal !== previous.current) clear();
    previous.current = signal;
  }, [signal, clear]);
}

export function useControlField(attrs: object, clear: () => void, grouped = false) {
  const context = useContext(FormItemContext);
  const field = grouped ? undefined : context;
  useFieldClear(field?.clearSignal, clear);
  return {
    attributes: {
      ...fieldAttrs(field, attrs),
      onBlur: (event: React.FocusEvent) => {
        if (leftField(event)) field?.notifyBlur();
      },
    },
    notifyChange: () => field?.notifyChange(),
  };
}
