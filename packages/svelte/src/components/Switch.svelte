<script lang="ts">
  import { fieldAttrs, leftField } from '../internal/fieldAttrs.js';
  import { useFormField } from '../internal/formField';
  let {
    modelValue = $bindable(false),
    disabled = false,
    class: className = '',
    onUpdateModelValue = undefined,
    onChange = undefined,
    ...attrs
  } = $props();
  const field = useFormField(() => {
    modelValue = false;
    onUpdateModelValue?.(modelValue);
  });
  const update = () => {
    if (disabled) return;
    modelValue = !modelValue;
    onUpdateModelValue?.(modelValue);
    onChange?.(modelValue);
    field?.notifyChange();
  };
</script>

<span
  class="a-switch {modelValue ? 'a-switch--checked' : ''} {disabled ? 'a-switch--disabled' : ''} {className}"
  {...attrs}
  {...fieldAttrs(field, attrs)}
  onfocusout={(event) => { if (leftField(event)) field?.notifyBlur(); }}
  role="switch"
  tabindex={disabled ? -1 : 0}
  aria-checked={modelValue}
  aria-disabled={disabled}
  onclick={update}
  onkeydown={(event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) update();
    }
  }}
></span>
