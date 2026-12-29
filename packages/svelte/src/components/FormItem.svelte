<script lang="ts">
  import { connectFieldLabel, focusField } from '../internal/fieldAttrs.js';
  import { getContext, setContext, tick } from 'svelte';
  import { derived, writable, type Readable } from 'svelte/store';
  let {
    label = '',
    for: htmlFor = '',
    field = '',
    prop = '',
    isValid = true,
    invalid = false,
    invalidMessage = '',
    class: className = '',
    children = undefined,
  } = $props();
  const uid = $props.id();
  const id = 'a-field-' + uid;
  let labelEl = $state<HTMLLabelElement>();
  $effect(() => connectFieldLabel(labelEl, id, htmlFor));
  const form = getContext<any>('anyui-form') ?? {};
  const fallbackValidation = writable<Record<string, { isValid: boolean; message: string }>>({});
  const fallbackClearSignals = writable<Record<string, number>>({});
  const fallbackClearAllSignal = writable(0);
  const validationStore = form.validation ?? fallbackValidation;
  const clearSignalsStore: Readable<Record<string, number>> = form.clearSignals ?? fallbackClearSignals;
  const clearAllSignalStore: Readable<number> = form.clearAllSignal ?? fallbackClearAllSignal;
  const fieldStore = writable('');
  const formatStyleSize = (value: string | number | undefined) => (typeof value === 'number' ? value + 'px' : value);
  const formattedLabelWidth = $derived(formatStyleSize(form.labelWidth));
  const fieldName = $derived(prop || field);
  $effect(() => {
    fieldStore.set(fieldName);
  });
  const formValidation = $derived(fieldName ? $validationStore[fieldName] : undefined);
  const valid = $derived(Boolean(isValid) && !invalid && formValidation?.isValid !== false);
  const message = $derived(invalidMessage || formValidation?.message || '');
  const itemRules = $derived(fieldName ? form.rules?.[fieldName] : undefined);
  const notifyChange = () => {
    if (fieldName && itemRules?.some((item: any) => item.triggerType === 'change')) void tick().then(() => form.validateField?.(fieldName));
  };
  const notifyBlur = () => {
    if (fieldName && itemRules?.some((item: any) => item.triggerType === 'blur')) void tick().then(() => form.validateField?.(fieldName));
  };
  const clearSignalStore = derived([clearSignalsStore, clearAllSignalStore, fieldStore], ([$clearSignals, $clearAllSignal, $field]) =>
    ($field ? $clearSignals[$field] ?? 0 : 0) + $clearAllSignal,
  );
  setContext('anyui-form-item', {
    get labelId() { return label ? id + '-label' : undefined; },
    get errorId() { return valid ? undefined : id + '-error'; },
    fieldStore,
    clearSignalStore,
    notifyChange,
    notifyBlur,
  });
</script>

<div class="a-form-item {!valid ? 'a-form-item--invalid' : ''} {className}" data-field={fieldName || undefined}>
  <div class="a-form-item-inner">
    {#if label}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (the label forwards focus to the control, which owns keyboard activation) -->
      <label bind:this={labelEl} id={id + '-label'} for={htmlFor || undefined} onclick={focusField} class="a-form-item-inner__label" style:width={formattedLabelWidth}><span>{label}</span></label>
    {/if}
    <div class="a-form-item-inner__content">{@render children?.()}</div>
  </div>
  {#if !valid}
    <div class="a-form-item-invalid">
      {#if label}<div class="a-form-item-invalid__placeholder" style:width={formattedLabelWidth}></div>{/if}
      <div id={id + '-error'} role="alert" class="a-form-item-invalid__msg">{message}</div>
    </div>
  {/if}
</div>
