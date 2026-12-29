import {
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
  type ComponentPropsWithoutRef,
} from 'react';
import { createNumberField } from '../../../svelte/src/internal/inputNumber.js';
import { fieldAttrs } from '../../../svelte/src/internal/fieldAttrs.js';
import { FormItemContext, useFieldClear } from '../formItemContext';

type Props = Omit<
  ComponentPropsWithoutRef<'input'>,
  'value' | 'defaultValue' | 'type' | 'onChange' | 'min' | 'max' | 'step'
> & {
  ref?: Ref<HTMLInputElement>;
  modelValue?: number | null;
  min?: number;
  max?: number;
  step?: number;
  readonly?: boolean;
  decreaseLabel?: string;
  increaseLabel?: string;
  onUpdateModelValue?: (value: number | null) => void;
  onChange?: (value: number | null) => void;
};

export function InputNumber({
  ref,
  modelValue,
  min,
  max,
  step,
  disabled,
  readOnly,
  readonly = readOnly,
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  onUpdateModelValue,
  onChange,
  onBlur,
  onInput,
  onKeyDown,
  className = '',
  ...attrs
}: Props) {
  const form = useContext(FormItemContext);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const [initial] = useState(modelValue ?? '');
  const [draft, setDraft] = useState(modelValue ?? NaN);
  const [field] = useState(() => createNumberField(modelValue));
  useEffect(() => {
    field.sync(input.current, modelValue);
    setDraft(modelValue ?? NaN);
  }, [field, modelValue]);
  function update(value: number | null, validate = true) {
    setDraft(value ?? NaN);
    onUpdateModelValue?.(value);
    onChange?.(value);
    if (validate) form?.notifyChange();
  }
  useFieldClear(form?.clearSignal, () => {
    field.sync(input.current, null);
    update(null, false);
  });
  function adjust(direction: number) {
    input.current?.focus();
    field.commit(input.current, step, update, direction);
    setDraft(input.current?.valueAsNumber ?? NaN);
  }
  return (
    <div
      className={`a-input a-input-number${disabled ? ' a-input--disabled' : ''} ${className}`.trim()}
    >
      <input
        {...attrs}
        {...fieldAttrs(form, attrs)}
        ref={input}
        type="number"
        inputMode="decimal"
        className="a-input__inner"
        defaultValue={initial}
        step="any"
        min={min}
        max={max}
        disabled={disabled}
        readOnly={readonly}
        onInput={(event) => {
          setDraft(event.currentTarget.valueAsNumber);
          onInput?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            !event.defaultPrevented &&
            !event.nativeEvent.isComposing &&
            field.keydown(event, step, update)
          ) {
            setDraft(event.currentTarget.valueAsNumber);
          }
        }}
        onBlur={(event) => {
          field.commit(input.current, step, update);
          setDraft(event.currentTarget.valueAsNumber);
          onBlur?.(event);
          form?.notifyBlur();
        }}
      />
      <div className="a-input-number__buttons">
        <button
          type="button"
          tabIndex={-1}
          aria-label={decreaseLabel}
          disabled={disabled || readonly || (min != null && draft <= min)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => adjust(-1)}
        >
          −
        </button>
        <button
          type="button"
          tabIndex={-1}
          aria-label={increaseLabel}
          disabled={disabled || readonly || (max != null && draft >= max)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => adjust(1)}
        >
          +
        </button>
      </div>
    </div>
  );
}
