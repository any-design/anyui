<script lang="ts">
  import { fieldAttrs } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField.js';
  import { otpIndex, otpInput, otpKeydown, otpLength, otpPaste, otpValue, selectOtpCell } from '../internal/otp.js';
  let {
    modelValue = $bindable(''),
    length = 6,
    size = 'default',
    disabled = false,
    masked = false,
    autoFocus = false,
    'aria-label': label = 'One-time code',
    name = undefined,
    class: className = '',
    onUpdateModelValue = undefined as ((value: string) => void) | undefined,
    onComplete = undefined as ((value: string) => void) | undefined,
    ...attrs
  } = $props();
  let inputEl = $state<HTMLInputElement>();
  let focused = $state(false);
  const value = $derived(otpValue(modelValue, length));
  const cells = $derived(Array.from({ length: otpLength(length) }, (_, index) => value[index] || ''));
  let activeIndex = $derived(otpIndex(value.length, value, length));
  const form = useFormField(() => {
    modelValue = '';
    activeIndex = 0;
    onUpdateModelValue?.('');
  });
  const update = (raw: string, index: number) => {
    if (disabled) return;
    const next = otpValue(raw, length);
    if (inputEl) inputEl.value = next;
    if (next !== value) {
      modelValue = next;
      onUpdateModelValue?.(next);
      form?.notifyChange();
      if (next.length === otpLength(length)) onComplete?.(next);
    }
    activeIndex = otpIndex(index, next, length);
    selectOtpCell(inputEl, activeIndex);
  };
  const focusAt = (index: number) => {
    if (disabled) return;
    activeIndex = otpIndex(index, value, length);
    inputEl?.focus({ preventScroll: true });
    selectOtpCell(inputEl, activeIndex);
  };
  $effect(() => selectOtpCell(inputEl, activeIndex));
  $effect(() => {
    if (autoFocus && !disabled) inputEl?.focus({ preventScroll: true });
  });
</script>

<div
  class="a-otp-input {size !== 'default' ? `a-otp-input--${size}` : ''} {disabled ? 'a-otp-input--disabled' : ''} {className}"
  role="group"
  aria-disabled={disabled}
  onpointerdown={(e) => {
    e.preventDefault();
    focusAt(value.length);
  }}
>
  <input
    bind:this={inputEl}
    class="a-otp-input__hidden-input"
    type={masked ? 'password' : 'text'}
    {value}
    {name}
    aria-label={label}
    {...fieldAttrs(form, attrs)}
    inputmode="numeric"
    autocomplete="one-time-code"
    {disabled}
    onkeydown={(e) => otpKeydown(e, activeIndex, value, update)}
    onpaste={(e) => otpPaste(e, length, update)}
    oninput={(e) => { if (!('isComposing' in e && e.isComposing)) otpInput(e.currentTarget, length, update); }}
    oncompositionend={(e) => otpInput(e.currentTarget, length, update)}
    onfocus={() => {
      focused = true;
      selectOtpCell(inputEl, activeIndex);
    }}
    onblur={() => { focused = false; form?.notifyBlur(); }}
  />
  {#each cells as char, index (index)}
    <div
      class="a-otp-input__cell {char ? 'a-otp-input__cell--filled' : ''} {focused && index === activeIndex ? 'a-otp-input__cell--active' : ''}"
      role="presentation"
      aria-hidden="true"
      onpointerdown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        focusAt(index);
      }}
    >
      {#if char}<span class="a-otp-input__char">{masked ? '•' : char}</span>{/if}
    </div>
  {/each}
</div>
