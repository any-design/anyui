import type { InjectionKey } from 'vue';

interface AccordionContext {
  nextIndex: () => number;
  isItemExpanded: (key: string | number) => boolean;
  toggle: (key: string | number) => void;
}

export const ACCORDION_CONTEXT: InjectionKey<AccordionContext> = Symbol('accordionContext');

export type AAccordionMode = 'single' | 'multiple';
