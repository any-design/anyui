type Input = HTMLInputElement | null | undefined;
type Notify = (value: number | null) => void;
export function createNumberField(initial: number | null | undefined): {
  sync(input: Input, value: number | null | undefined): void;
  commit(input: Input, step: number | undefined, notify: Notify, direction?: number): void;
  keydown(
    event: {
      key: string;
      keyCode: number;
      isComposing?: boolean;
      currentTarget: EventTarget | null;
      preventDefault(): void;
    },
    step: number | undefined,
    notify: Notify,
  ): boolean;
};
