interface TriggerOptions {
  triggerType: string;
  disabled?: boolean;
  kind?: string;
  group?: string;
  openDelay?: number;
  hideDelay?: number;
  closeWhenClickOutside?: boolean;
}
export function createPopperController(
  options: () => TriggerOptions,
  changed: (open: boolean) => void,
): {
  bind(element: HTMLElement, id: string): () => void;
  position(element: HTMLElement, placement: string, distance: number, fixed: boolean): (() => void) | undefined;
  show(): void;
  hide(): void;
  describeTrigger(): void;
};
