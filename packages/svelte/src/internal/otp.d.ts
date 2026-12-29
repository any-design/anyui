type Update = (value: string, index: number) => void;
export function otpLength(length: number): number;
export function otpValue(value: string, length: number): string;
export function otpIndex(index: number, value: string, length: number): number;
export function selectOtpCell(input: HTMLInputElement | null | undefined, index: number): void;
export function otpKeydown(event: KeyboardEvent, index: number, value: string, update: Update): void;
export function otpInput(input: HTMLInputElement, length: number, update: Update): void;
export function otpPaste(event: ClipboardEvent, length: number, update: Update): void;
