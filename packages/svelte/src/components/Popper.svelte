<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { createPopperController } from '../internal/popper.js';
  import type { APopperTriggerType } from '../types';
  let {
    triggerType = 'hover' as APopperTriggerType,
    visible = false,
    disabled = false,
    kind = undefined as 'menu' | 'tooltip' | undefined,
    appendToBody = true,
    placement = 'bottom',
    offset = 18,
    openDelay = 0,
    hideDelay = 100,
    closeWhenClickOutside = true,
    group = '',
    popupClass = '',
    zIndex = 3000,
    class: className = '',
    children = undefined,
    popup = undefined,
    onPopupStatusChanged = undefined,
  } = $props();
  const uid = $props.id();
  const popupId = 'a-popper-' + uid;
  let triggerEl: HTMLSpanElement;
  let popupEl = $state<HTMLDivElement>();
  let open = $state(false);
  const controller = createPopperController(
    () => ({ triggerType, group, kind, disabled, openDelay, hideDelay, closeWhenClickOutside }),
    (next) => {
      open = next;
      onPopupStatusChanged?.(next);
    },
  );

  onMount(() => controller.bind(triggerEl, popupId));
  $effect(() => {
    const manual = triggerType === 'manual' && visible;
    const inactive = disabled;
    kind;
    untrack(() => {
      if (manual && !inactive) controller.show();
      else controller.hide();
      controller.describeTrigger();
    });
  });
  $effect(() => {
    if (popupEl) return controller.position(popupEl, placement, offset, appendToBody);
  });
  export function show() { controller.show(); }
  export function hide() { controller.hide(); }
  export function getTriggerEl() { return triggerEl; }
  export function getPopupEl() { return popupEl; }

  function portal(node: HTMLElement) {
    if (appendToBody) document.body.appendChild(node);
    return { destroy() { node.remove(); } };
  }
</script>

<span bind:this={triggerEl} class="a-popper__trigger {className}">
  {@render children?.()}
</span>
{#if open}
  {#key appendToBody}
    <div bind:this={popupEl} use:portal id={popupId} role={kind}
      class="a-popper__popup {popupClass}" style:z-index={zIndex}>
      {@render popup?.()}
    </div>
  {/key}
{/if}
