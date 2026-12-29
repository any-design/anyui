<script lang="ts">
  import type { HTMLTextareaAttributes } from 'svelte/elements';
  import { fieldAttrs } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField.js';
  let {
    modelValue = $bindable(''),
    width = '100%' as string | number,
    height = undefined,
    placeholder = '',
    disabled = false,
    readonly = false,
    borderless = false,
    disableResizeCorner = false,
    resizable = false,
    maxlength = undefined,
    minlength = undefined,
    autocomplete = 'off' as HTMLTextareaAttributes['autocomplete'],
    autocorrect = 'off' as HTMLTextareaAttributes['autocorrect'],
    spellcheck = undefined,
    wrap = undefined,
    class: className = '',
    before = undefined,
    after = undefined,
    onUpdateModelValue = undefined,
    onInput = undefined,
    onChange = undefined,
    onSubmit = undefined,
    onBlur = undefined,
    onkeydown = undefined,
    ...attrs
  } = $props();
  const value = $derived(String(modelValue ?? ''));
  const formattedWidth = $derived(typeof width === 'number' ? width + 'px' : width);
  const formattedHeight = $derived(typeof height === 'number' ? height + 'px' : height);
  const isResizable = $derived(!disableResizeCorner && resizable);
  const clearValue = () => {
    modelValue = '';
    onUpdateModelValue?.('');
    onChange?.('');
  };
  const formItem = useFormField(clearValue);
</script>

<div class="a-textarea {borderless ? 'a-textarea--borderless' : ''} {isResizable ? 'a-textarea--resizable' : ''} {disableResizeCorner ? 'a-textarea--not-resizable' : ''} {className}" style:width={formattedWidth} style:height={formattedHeight}>
  {@render before?.()}
  <textarea
    {...attrs}
    {...fieldAttrs(formItem, attrs)}
    class="a-textarea__inner"
    {value}
    {placeholder}
    {disabled}
    readonly={readonly}
    {maxlength}
    {minlength}
    {autocomplete}
    {autocorrect}
    {spellcheck}
    {wrap}
    oninput={(event) => {
      modelValue = event.currentTarget.value;
      onUpdateModelValue?.(event.currentTarget.value);
      onInput?.(event);
    }}
    onchange={(event) => {
      onChange?.(event.currentTarget.value);
      formItem?.notifyChange?.();
    }}
    onblur={(event) => {
      onBlur?.(event);
      formItem?.notifyBlur?.();
    }}
    onkeydown={(event) => {
      onkeydown?.(event);
      if (event.key === 'Enter' && !event.defaultPrevented && !event.isComposing && event.keyCode !== 229) {
        onSubmit?.(value);
      }
    }}
  ></textarea>
  {@render after?.()}
</div>
