export function observeImage(
  container: HTMLElement | null | undefined,
  src: string | undefined,
  threshold: number,
  finish: (loaded: boolean) => void,
): (() => void) | undefined;
export function imageBackground(src: string): string;
