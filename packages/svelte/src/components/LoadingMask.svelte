<script lang="ts">
  import { runTransition } from '../internal/transition.js';
  import { untrack } from 'svelte';
  import Spinner from './Spinner.svelte';
  // A loading overlay which covers its children (or the whole screen).
  let {
    loading = false,
    text = '',
    fullscreen = false,
    zIndex = 2000,
    class: className = '',
    children = undefined,
  } = $props();

  // replicates Vue's <transition> fade classes
  let rendered = $state(untrack(() => loading));
  let transitionClass = $state('');
  let firstTransition = true;
  $effect(() => {
    const active = loading;
    if (firstTransition) {
      firstTransition = false;
      rendered = active;
      return;
    }
    if (active) rendered = true;
    return runTransition('a-loading-mask', active, 240,
      (next) => { transitionClass = next; },
      () => { if (!active) rendered = false; },
    );
  });
</script>

<div class="a-loading-mask-wrapper {className}">
  {@render children?.()}
  {#if rendered}
    <div
      class="a-loading-mask {fullscreen ? 'a-loading-mask--fullscreen' : ''} {transitionClass}"
      style:z-index={fullscreen ? zIndex : undefined}
    >
      <Spinner class="a-loading-mask__spinner" />
      {#if text}<span class="a-loading-mask__text">{text}</span>{/if}
    </div>
  {/if}
</div>
