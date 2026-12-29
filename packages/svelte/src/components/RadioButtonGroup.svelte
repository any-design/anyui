<script lang="ts">
  import { fieldAttrs, leftField } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField';
  import { tick } from 'svelte';
  import type { ARadioGroupItems } from '../types';
  import { activateOnKey, moveRadioFocus, radioButtonPosition, radioTabStop } from '../internal/a11y.js';
  let {
    items = [] as ARadioGroupItems,
    modelValue = $bindable(undefined),
    round = false,
    size = 'default',
    class: className = '',
    children = undefined,
    onUpdateModelValue = undefined,
    onChange = undefined,
    ...attrs
  } = $props();
  const field = useFormField(() => {
    modelValue = undefined;
    onUpdateModelValue?.(modelValue);
    onChange?.(undefined);
  });
  let containerEl = $state<HTMLDivElement>();
  let bgBlockPosition = $state<{ width: number; left: number } | undefined>(undefined);
  const bgBlockStyle = $derived(bgBlockPosition
    ? 'opacity: 1; transform: translateX(' + bgBlockPosition.left + 'px) scale(1); width: ' + bgBlockPosition.width + 'px;'
    : 'opacity: 0; transform: scale(0.4);');
  $effect(() => {
    void items;
    void round;
    void size;
    updatePosition(modelValue);
  });
  const updatePosition = async (value: string | number | undefined) => {
    if (typeof value === 'undefined' || value === null) {
      bgBlockPosition = undefined;
      return;
    }
    await tick();
    if (value !== modelValue) return;
    const index = items.findIndex((item) => item.value === value);
    const button = containerEl?.querySelectorAll<HTMLElement>('.a-radio-button')[index];
    bgBlockPosition = radioButtonPosition(button);
  };
  const update = (value: string | number) => {
    if (modelValue === value) return;
    modelValue = value;
    onUpdateModelValue?.(value);
    onChange?.(value);
    field?.notifyChange();
    updatePosition(value);
  };
  // keep the highlight on the selected button when button widths change after
  // the first measurement (web font swap, container resize)
  $effect(() => {
    const buttons = containerEl?.querySelector('.a-radio-button-group__buttons');
    if (!buttons || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (typeof modelValue !== 'undefined' && modelValue !== null) updatePosition(modelValue);
    });
    observer.observe(buttons);
    if (containerEl) observer.observe(containerEl);
    return () => observer.disconnect();
  });
  // the segmented control is a single tab stop; arrows move the selection
  const tabStop = $derived(radioTabStop(items.map((item) => item.value), modelValue));
</script>

<div
  bind:this={containerEl}
  class="a-radio-button-group {round ? 'a-radio-button-group--round' : ''} {size !== 'default' ? 'a-radio-button-group--' + size : ''} {bgBlockPosition ? 'a-radio-button-group--animated' : ''} {className}"
>
  <!-- the buttons are the tab stops (WAI-ARIA radio group); the group itself is not focusable -->
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    class="a-radio-button-group__buttons"
    {...attrs}
    {...fieldAttrs(field, attrs)}
    onfocusout={(event) => { if (leftField(event)) field?.notifyBlur(); }}
    role="radiogroup"
    onkeydown={(event) => moveRadioFocus(event, event.currentTarget, '.a-radio-button')}
  >
    {#each items as item, index}
      <div
        class="a-radio-button {modelValue === item.value ? 'a-radio-button--selected' : ''}"
        role="radio"
        tabindex={index === tabStop ? 0 : -1}
        aria-checked={modelValue === item.value}
        onclick={() => update(item.value)}
        onkeydown={(event) => activateOnKey(event, () => update(item.value))}
      >{item.label}</div>
    {/each}
    <div class="a-radio-button-group__bg" aria-hidden="true" style={bgBlockStyle}></div>
  </div>
  {@render children?.()}
</div>
