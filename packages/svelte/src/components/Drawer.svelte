<script lang="ts">
  import { runTransition } from '../internal/transition.js';
  import { untrack } from 'svelte';
  import { attachOverlay } from '../internal/overlay.js';
  let {
    modelValue = $bindable(false),
    position = 'left',
    width = '30%' as string | number,
    withMask = true,
    appendToBody = true,
    lockScroll = true,
    lockTarget = 'document.body',
    glassOpacity = 1,
    zIndex = 100,
    maskZIndex = undefined,
    transitionName = '',
    drawerClass = '',
    maskClass = '',
    bodyClass = '',
    'aria-label': ariaLabel = undefined,
    'aria-labelledby': labelledBy = undefined,
    'aria-describedby': describedBy = undefined,
    class: className = '',
    children = undefined,
    onUpdateModelValue = undefined,
  } = $props();
  const formattedWidth = $derived(typeof width === 'number' ? width + 'px' : width);
  const opacity = $derived(Math.max(0, Math.min(1, Number(glassOpacity))));
  const backgroundColor = $derived(opacity < 1
    ? `color-mix(in srgb, var(--a-surface, var(--bg)) ${opacity * 100}%, transparent)`
    : undefined);
  const transition = $derived(transitionName || 'a-drawer');
  const close = () => {
    modelValue = false;
    onUpdateModelValue?.(false);
  };

  // replicates Vue's <transition> class flow using the same stylesheet classes
  let rendered = $state(untrack(() => modelValue));
  let wrapper = $state<HTMLDivElement>();
  let transitionClass = $state('');
  let firstTransition = true;
  $effect(() => {
    const active = modelValue;
    if (firstTransition) {
      firstTransition = false;
      rendered = active;
      return;
    }
    if (active) rendered = true;
    return runTransition(transition, active, 240,
      (next) => { transitionClass = next; },
      () => { if (!active) rendered = false; },
    );
  });

  $effect(() => {
    if (!modelValue || !wrapper) return;
    return attachOverlay(wrapper, {
      modal: withMask, order: zIndex, lock: lockScroll, target: lockTarget, close,
    });
  });

  const portal = (node: HTMLElement) => {
    if (!appendToBody || typeof document === 'undefined') return undefined;
    document.body.appendChild(node);
    return {
      destroy() {
        node.remove();
      },
    };
  };
</script>

{#if rendered}
  <div class="a-drawer a-drawer--{position} {transitionClass} {drawerClass} {className}" bind:this={wrapper}
    role="dialog" tabindex="-1" aria-modal={withMask || undefined}
    aria-label={ariaLabel || (labelledBy ? undefined : 'Drawer')}
    aria-labelledby={labelledBy} aria-describedby={describedBy}
    inert={!modelValue} use:portal>
    {#if withMask}<div
      class="a-drawer__mask {appendToBody ? 'a-drawer__mask--outside' : ''} {maskClass}"
      style:z-index={maskZIndex || zIndex - 1}
      role="presentation"
      aria-hidden="true"
      onclick={close}
    ></div>{/if}
    <div class="a-drawer__body {appendToBody ? 'a-drawer__body--outside' : ''} {bodyClass}" style:width={formattedWidth} style:z-index={zIndex} style:background-color={backgroundColor}>{@render children?.()}</div>
  </div>
{/if}
