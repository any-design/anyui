<script lang="ts">
  import { fieldAttrs, leftField } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField';
  import type { ARadioGroupItems } from '../types';
  import { activateOnKey, moveRadioFocus, radioTabStop } from '../internal/a11y.js';
  let {
    items = [] as ARadioGroupItems,
    modelValue = $bindable(undefined),
    class: className = '',
    onUpdateModelValue = undefined,
    onChange = undefined,
    ...attrs
  } = $props();
  const field = useFormField(() => {
    modelValue = undefined;
    onUpdateModelValue?.(modelValue);
    onChange?.(undefined);
  });
  const update = (value: string | number) => {
    if (modelValue === value) return;
    modelValue = value;
    onUpdateModelValue?.(value);
    onChange?.(value);
    field?.notifyChange();
  };
  // a radio group is a single tab stop; arrows move the selection
  const tabStop = $derived(radioTabStop(items.map((item) => item.value), modelValue));
</script>

<!-- the radios are the tab stops (WAI-ARIA radio group); the group itself is not focusable -->
<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
  class="a-radio-group {className}"
  {...attrs}
  {...fieldAttrs(field, attrs)}
  onfocusout={(event) => { if (leftField(event)) field?.notifyBlur(); }}
  role="radiogroup"
  onkeydown={(event) => moveRadioFocus(event, event.currentTarget, '.a-radio')}
>
  {#each items as item, index}
    <div
      class="a-radio {modelValue === item.value ? 'a-radio--checked' : ''}"
      role="radio"
      tabindex={index === tabStop ? 0 : -1}
      aria-checked={modelValue === item.value}
      onclick={() => update(item.value)}
      onkeydown={(event) => activateOnKey(event, () => update(item.value))}
    >
      <div class="a-radio-check">{#if modelValue === item.value}<div class="a-radio-check__inner"></div>{/if}</div>
      <div class="a-radio__label">{item.label}</div>
    </div>
  {/each}
</div>
