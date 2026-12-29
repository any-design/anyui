export function runTransition(
  name: string, active: boolean, duration: number,
  setClass: (value: string) => void, finish: () => void,
): () => void;
