<script lang="ts">
  import { fieldAttrs, leftField } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField';
  import { sliderKeyValue, sliderValue } from '../internal/slider.js';
  let {
    modelValue = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    showTooltip = true,
    width = undefined,
    class: className = '',
    onUpdateModelValue = undefined as ((value: number) => void) | undefined,
    onChange = undefined as ((value: number) => void) | undefined,
    ...attrs
  } = $props();
  const field = useFormField(() => {
    modelValue = sliderValue(min, min, max, step);
    onUpdateModelValue?.(modelValue);
  });
  let trackEl = $state<HTMLDivElement>();
  let dragging = $state(false);
  let hovering = $state(false);
  const clampToStep = (raw: number) => sliderValue(raw, min, max, step);
  const value = $derived(clampToStep(Number(modelValue)));
  const percent = $derived(max > min ? ((value - min) / (max - min)) * 100 : 0);
  const formattedWidth = $derived(
    width === undefined ? undefined : typeof width === 'number' ? width + 'px' : width,
  );
  const tooltipVisible = $derived(showTooltip && !disabled && (dragging || hovering));
  const commit = (raw: number) => {
    const next = clampToStep(raw);
    if (next === value) return;
    modelValue = next;
    onUpdateModelValue?.(next);
  };
  const valueFromPointer = (clientX: number) => {
    if (!trackEl) return value;
    const rect = trackEl.getBoundingClientRect();
    if (!rect.width) return value;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return min + ratio * (max - min);
  };
  const handlePointerDown = (e: PointerEvent) => {
    if (disabled || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    const target = e.currentTarget as HTMLElement;
    target.focus({ preventScroll: true });
    target.setPointerCapture(e.pointerId);
    dragging = true;
    commit(valueFromPointer(e.clientX));
    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId === e.pointerId) commit(valueFromPointer(moveEvent.clientX));
    };
    const handleUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== e.pointerId) return;
      target.removeEventListener('pointermove', handleMove);
      target.removeEventListener('pointerup', handleUp);
      target.removeEventListener('pointercancel', handleUp);
      target.removeEventListener('lostpointercapture', handleUp);
      if (target.hasPointerCapture(upEvent.pointerId)) target.releasePointerCapture(upEvent.pointerId);
      dragging = false;
      onChange?.(value);
      field?.notifyChange();
    };
    target.addEventListener('pointermove', handleMove);
    target.addEventListener('pointerup', handleUp);
    target.addEventListener('pointercancel', handleUp);
    target.addEventListener('lostpointercapture', handleUp);
  };
  const handleKeyDown = (e: KeyboardEvent) => {
    if (disabled) return;
    const next = sliderKeyValue(e.key, value, min, max, step);
    if (next === undefined) return;
    e.preventDefault();
    if (next === value) return;
    commit(next);
    onChange?.(clampToStep(next));
    field?.notifyChange();
  };
</script>

<div
  class="a-slider {disabled ? 'a-slider--disabled' : ''} {dragging ? 'a-slider--dragging' : ''} {className}"
  style:width={formattedWidth}
  {...attrs}
  {...fieldAttrs(field, attrs)}
  onfocusout={(event) => { if (leftField(event)) field?.notifyBlur(); }}
  role="slider"
  tabindex={disabled ? -1 : 0}
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={value}
  aria-disabled={disabled}
  onpointerdown={handlePointerDown}
  onkeydown={handleKeyDown}
>
  <div class="a-slider__track" bind:this={trackEl}>
    <div class="a-slider__fill" style:width={percent + '%'}></div>
    <div
      class="a-slider__thumb"
      role="presentation"
      style:left={percent + '%'}
      onpointerenter={() => (hovering = true)}
      onpointerleave={() => (hovering = false)}
    >
      {#if tooltipVisible}
        <div class="a-slider__tooltip">{value}</div>
      {/if}
    </div>
  </div>
</div>
