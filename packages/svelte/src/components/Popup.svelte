<script lang="ts">
  import { runTransition } from '../internal/transition.js';
  import { untrack } from 'svelte';
  import { attachOverlay } from '../internal/overlay.js';
  // A low-level centered overlay primitive, used by Dialog and friends.
  let {
    modelValue = $bindable(false),
    appendToBody = true,
    maskClosable = true,
    showMask = true,
    width = undefined,
    zIndex = 1000,
    'aria-label': ariaLabel = undefined,
    'aria-labelledby': labelledBy = undefined,
    'aria-describedby': describedBy = undefined,
    class: className = '',
    children = undefined,
    onUpdateModelValue = undefined,
    onOpen = undefined,
    onClose = undefined,
  } = $props();

  const panelWidth = $derived(
    width === undefined ? undefined : typeof width === 'number' ? width + 'px' : width,
  );

  // replicates Vue's <transition> class flow using the same stylesheet classes.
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
    return runTransition('a-popup', active, 240,
      (next) => { transitionClass = next; },
      () => { if (!active) rendered = false; },
    );
  });

  let firstEmit = true;
  let selfClosed = false;
  $effect(() => {
    const active = modelValue;
    if (firstEmit) {
      firstEmit = false;
      return;
    }
    if (active) {
      onOpen?.();
    } else if (selfClosed) {
      selfClosed = false;
    } else {
      onClose?.();
    }
  });

  $effect(() => {
    if (!modelValue || !wrapper) return;
    return attachOverlay(wrapper, {
      modal: showMask, order: zIndex, lock: showMask, close: () => onMaskClicked(),
    });
  });

  const doClose = () => {
    if (!modelValue) return;
    selfClosed = true;
    modelValue = false;
    onUpdateModelValue?.(false);
    onClose?.();
  };

  const onMaskClicked = () => {
    if (!maskClosable) return;
    doClose();
  };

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
  <div
    class="a-popup {transitionClass} {className}"
    style:z-index={zIndex}
    bind:this={wrapper}
    role="dialog"
    aria-modal={showMask || undefined}
    aria-label={ariaLabel || (labelledBy ? undefined : 'Popup')}
    aria-labelledby={labelledBy}
    aria-describedby={describedBy}
    tabindex="-1"
    inert={!modelValue}
    use:portal
  >
    {#if showMask}<div
      class="a-popup__mask"
      role="presentation"
      aria-hidden="true"
      onclick={onMaskClicked}
    ></div>{/if}
    <div class="a-popup__panel" style:width={panelWidth}>
      {@render children?.()}
    </div>
  </div>
{/if}
