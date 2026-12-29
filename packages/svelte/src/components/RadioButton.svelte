<script lang="ts">
  import { activateOnKey } from '../internal/a11y.js';
  let {
    label = undefined,
    disabled = false,
    value = undefined,
    selected = undefined,
    modelValue = undefined,
    class: className = '',
    children = undefined,
    onClick = undefined,
  } = $props();
  const checked = $derived(typeof selected === 'boolean' ? selected : value != null && (selected ?? modelValue) === value);
  const activate = (event: MouseEvent | KeyboardEvent) => {
    if (!disabled) onClick?.(event, value);
  };
</script>

<div
  class="a-radio-button {className}"
  class:a-radio-button--selected={checked}
  class:a-radio-button--disabled={disabled}
  role="radio"
  tabindex={disabled ? -1 : 0}
  aria-checked={checked}
  aria-disabled={disabled || undefined}
  onclick={activate}
  onkeydown={(event) => { if (!disabled) activateOnKey(event, activate); }}
>
  {#if children}{@render children()}{:else}{label ?? value}{/if}
</div>
