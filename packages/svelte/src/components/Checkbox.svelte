<script lang="ts">
  import { activateOnKey } from '../internal/a11y.js';
  import { fieldAttrs, leftField } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField';
  import Icon from '@iconify/svelte';
  let {
    label = '' as string | number,
    children = undefined,
    modelValue = $bindable(false),
    checkIcon = 'si-glyph:checked',
    class: className = '',
    onUpdateModelValue = undefined,
    onChange = undefined,
    ...attrs
  } = $props();
  const field = useFormField(() => {
    modelValue = false;
    onUpdateModelValue?.(modelValue);
  });
  const hasLabel = $derived((label !== '' && label != null) || !!children);
  const update = () => {
    modelValue = !modelValue;
    onUpdateModelValue?.(modelValue);
    onChange?.(modelValue);
    field?.notifyChange();
  };
</script>

<div
  class="a-checkbox {hasLabel ? 'a-checkbox--has-label' : ''} {modelValue ? 'a-checkbox--checked' : ''} {className}"
  {...attrs}
  {...fieldAttrs(field, attrs)}
  onfocusout={(event) => { if (leftField(event)) field?.notifyBlur(); }}
  role="checkbox"
  tabindex="0"
  aria-checked={modelValue}
  onclick={update}
  onkeydown={(event) => activateOnKey(event, update)}
>
  <div class="a-checkbox-checker">{#if modelValue}<Icon class="a-checkbox-checker__icon" aria-hidden="true" icon={checkIcon} />{/if}</div>
  {#if hasLabel}
    <div class="a-checkbox-label">{#if label !== '' && label != null}{label}{:else}{@render children?.()}{/if}</div>
  {/if}
</div>
