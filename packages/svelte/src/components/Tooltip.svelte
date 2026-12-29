<script lang="ts">
  import type { Snippet } from 'svelte';
  import Popper from './Popper.svelte';
  import type { APopperTriggerType } from '../types';
  let {
    content = '' as string | Snippet,
    placement = 'top',
    triggerType = 'hover' as APopperTriggerType,
    offset = 8,
    disabled = false,
    maxWidth = 260,
    openDelay = 0,
    hideDelay = 100,
    appendToBody = true,
    zIndex = 3000,
    popupClass = '',
    class: className = '',
    children = undefined,
    onVisibleChange = undefined,
  } = $props();
  let popper = $state<any>();
  export function show() { popper?.show(); }
  export function hide() { popper?.hide(); }
  const formattedMaxWidth = $derived(typeof maxWidth === 'number' ? maxWidth + 'px' : maxWidth);
</script>

<Popper
  bind:this={popper}
  class={className}
  kind="tooltip"
  {triggerType}
  {openDelay}
  {disabled}
  {placement}
  {offset}
  {hideDelay}
  {appendToBody}
  {zIndex}
  {popupClass}
  onPopupStatusChanged={(visible: boolean) => onVisibleChange?.(visible)}
>
  {@render children?.()}
  {#snippet popup()}
    <div class="a-tooltip" style:max-width={`min(${formattedMaxWidth}, calc(100vw - 16px))`}>
      {#if typeof content === 'function'}{@render content()}{:else}{content}{/if}
    </div>
  {/snippet}
</Popper>
