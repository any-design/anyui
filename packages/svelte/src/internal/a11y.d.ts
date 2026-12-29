export function isActivationKey(event: KeyboardEvent): boolean;
export function activateOnKey(event: KeyboardEvent, action: (event: KeyboardEvent) => void): boolean;
export function radioTabStop<T>(values: readonly T[], selected: T | undefined): number;
export function radioButtonPosition(
  button: HTMLElement | undefined | null,
): { width: number; left: number } | undefined;
export function moveRadioFocus(
  event: KeyboardEvent,
  container: HTMLElement | null | undefined,
  selector: string,
): boolean;
export function scrollOnKey(event: KeyboardEvent, region: EventTarget | null): void;
export function observeTableScroll(container: HTMLElement): () => void;
