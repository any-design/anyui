<script lang="ts">
  import { observeInputSlots } from '../internal/inputSlots.js';
  import { fieldAttrs } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField.js';
  let {
    modelValue = $bindable(''),
    width = '100%' as string | number,
    size = 'default',
    round = false,
    borderless = false,
    disabled = false,
    readonly = false,
    editable = true,
    measureSlots = true,
    prefixPadding = undefined as number | undefined,
    postfixPadding = undefined as number | undefined,
    leftPadding = undefined as number | undefined,
    rightPadding = undefined as number | undefined,
    prefix = undefined,
    postfix = undefined,
    postButton = undefined,
    placeholder = '',
    type = 'text',
    class: className = '',
    onUpdateModelValue = undefined,
    onInput = undefined,
    onChange = undefined,
    onSubmit = undefined,
    onBlur = undefined,
    onkeydown = undefined,
    ...attrs
  } = $props();
  let wrapper: HTMLDivElement;
  const px = (n: number | undefined) => n == null ? undefined : n + 'px';
  $effect(() => {
    // Snippets can appear or disappear without remounting the input.
    void prefix;
    void postfix;
    void postButton;
    return observeInputSlots(wrapper, measureSlots, size);
  });
  const value = $derived(String(modelValue ?? ''));
  const formattedWidth = $derived(typeof width === 'number' ? width + 'px' : width);
  const clearValue = () => {
    modelValue = '';
    onUpdateModelValue?.('');
    onChange?.('');
  };
  const formItem = useFormField(clearValue);
</script>

<div bind:this={wrapper} class="a-input {size === 'small' ? 'a-input--small' : ''} {size === 'large' ? 'a-input--large' : ''} {round ? 'a-input--round' : ''} {borderless ? 'a-input--borderless' : ''} {prefix ? 'a-input--has-prefix' : ''} {postfix && !postButton ? 'a-input--has-postfix' : ''} {postButton ? 'a-input--has-post-button' : ''} {disabled ? 'a-input--disabled' : ''} {readonly ? 'a-input--readonly' : ''} {className}" style:width={formattedWidth}>
  {#if prefix}<div class="a-input__prefix" style:padding-left={px(prefixPadding)}>{#if typeof prefix === 'function'}{@render prefix()}{:else}{prefix}{/if}</div>{/if}
  <input
    {...attrs}
    {...fieldAttrs(formItem, attrs)}
    class="a-input__inner"
    style:padding-left={px(leftPadding)}
    style:padding-right={px(rightPadding)}
    {value}
    {placeholder}
    {disabled}
    readonly={readonly || !editable}
    {type}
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
  />
  {#if postButton}
    <div class="a-input__post-button">{#if typeof postButton === 'function'}{@render postButton()}{:else}{postButton}{/if}</div>
  {:else if postfix}
    <div class="a-input__postfix" style:padding-right={px(postfixPadding)}>{#if typeof postfix === 'function'}{@render postfix()}{:else}{postfix}{/if}</div>
  {/if}
</div>
