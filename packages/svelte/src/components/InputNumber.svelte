<script lang="ts">
  import { fieldAttrs } from '../internal/fieldAttrs.js';
  import { untrack } from 'svelte';
  import { useFormField } from '../internal/formField.js';
  import type { HTMLInputAttributes } from 'svelte/elements';
  import { createNumberField } from '../internal/inputNumber.js';

  type Props = Omit<HTMLInputAttributes, 'value' | 'type' | 'min' | 'max' | 'step'> & {
    modelValue?: number | null; min?: number; max?: number; step?: number;
    decreaseLabel?: string; increaseLabel?: string;
    onUpdateModelValue?: (value: number | null) => void;
    onChange?: (value: number | null) => void;
    onBlur?: (event: FocusEvent) => void;
  };
  let { modelValue = $bindable(null), min, max, step, disabled, readonly, decreaseLabel = 'Decrease',
    increaseLabel = 'Increase', onUpdateModelValue, onChange, onBlur, oninput, onblur, onkeydown,
    class: className = '', ...attrs }: Props = $props();
  let input: HTMLInputElement;
  const initial = untrack(() => modelValue);
  const field = createNumberField(initial);
  let draft = $state(initial ?? NaN);
  $effect(() => {
    field.sync(input, modelValue);
    draft = modelValue ?? NaN;
  });
  function update(value: number | null, validate = true) {
    modelValue = value;
    draft = value ?? NaN;
    onUpdateModelValue?.(value);
    onChange?.(value);
    if (validate) form?.notifyChange();
  }
  function adjust(direction: number) {
    input.focus();
    field.commit(input, step, update, direction);
    draft = input.valueAsNumber;
  }
  const form = useFormField(() => { field.sync(input, null); update(null, false); });
</script>

<div class={['a-input a-input-number', disabled && 'a-input--disabled', className]}>
  <input {...attrs} {...fieldAttrs(form, attrs)} bind:this={input} type="number" inputmode="decimal" class="a-input__inner" value={initial}
    step="any" {min} {max} {disabled} {readonly}
    oninput={event => { draft = event.currentTarget.valueAsNumber; oninput?.(event); }}
    onkeydown={event => { onkeydown?.(event); if (!event.defaultPrevented && field.keydown(event, step, update)) draft = input.valueAsNumber; }}
    onblur={event => { field.commit(input, step, update); draft = input.valueAsNumber; onblur?.(event); onBlur?.(event); form?.notifyBlur(); }} />
  <div class="a-input-number__buttons">
    <button type="button" tabindex="-1" aria-label={decreaseLabel} disabled={disabled || readonly || (min != null && draft <= min)}
      onmousedown={event => event.preventDefault()} onclick={() => adjust(-1)}>−</button>
    <button type="button" tabindex="-1" aria-label={increaseLabel} disabled={disabled || readonly || (max != null && draft >= max)}
      onmousedown={event => event.preventDefault()} onclick={() => adjust(1)}>+</button>
  </div>
</div>
