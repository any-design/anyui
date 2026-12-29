export function attachOverlay(root: HTMLElement, options: {
  modal: boolean;
  order: number;
  lock: boolean;
  target?: string;
  close: () => void;
}): () => void;
