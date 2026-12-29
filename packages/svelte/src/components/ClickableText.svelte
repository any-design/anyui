<script lang="ts">
  import { activateOnKey } from '../internal/a11y.js';
  let {
    type = '',
    class: className = '',
    children = undefined,
    onClick = undefined,
  } = $props();
</script>

<span
  class="a-clickable-text {type ? 'a-clickable-text--' + type : ''} {className}"
  role="button"
  tabindex="0"
  onclick={(event) => onClick?.(event)}
  onkeydown={(event) => activateOnKey(event, () => onClick?.(event))}
>
  {@render children?.()}
</span>
