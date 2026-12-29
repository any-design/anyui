<script lang="ts">
  import { activateOnKey } from '../internal/a11y.js';
  let {
    label = '' as string | number,
    checked = false,
    class: className = '',
    onChange = undefined,
  } = $props();
</script>

<div
  class="a-radio {checked ? 'a-radio--checked' : ''} {className}"
  role="radio"
  tabindex="0"
  aria-checked={checked}
  onclick={() => !checked && onChange?.(!checked)}
  onkeydown={(event) => activateOnKey(event, () => { if (!checked) onChange?.(true); })}
>
  <div class="a-radio-check">{#if checked}<div class="a-radio-check__inner"></div>{/if}</div>
  {#if label !== '' && label != null}<div class="a-radio__label">{label}</div>{/if}
</div>
