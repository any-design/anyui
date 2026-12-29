<script lang="ts">
  import { imageBackground, observeImage } from '../internal/image.js';
  let {
    alt = '',
    threshold = 0.2,
    src = '',
    width = '100%' as string | number,
    height = '100%' as string | number,
    size = 'cover',
    position = 'center',
    repeat = 'no-repeat',
    loading = undefined,
    error = undefined,
    class: className = '',
  } = $props();
  const formatStyleSize = (value: string | number | undefined) => (typeof value === 'number' ? value + 'px' : value);
  const formattedWidth = $derived(formatStyleSize(width));
  const formattedHeight = $derived(formatStyleSize(height));
  let container: HTMLDivElement;
  let loaded = $state<boolean>();
  $effect(() => {
    loaded = undefined;
    return observeImage(container, src, threshold, (value) => { loaded = value; });
  });
</script>

<div bind:this={container} class="a-image {className}" data-src={src || undefined} style:width={formattedWidth} style:height={formattedHeight}>
  {#if src && loaded === undefined}
    <div class="a-image__loading">{#if typeof loading === 'function'}{@render loading()}{:else}{loading}{/if}</div>
  {:else if src && loaded}
    <div class="a-image__pic" role={alt ? 'img' : undefined} aria-label={alt || undefined} style:background-image={imageBackground(src)} style:background-size={size} style:background-position={position} style:background-repeat={repeat}></div>
  {:else}
    <div class="a-image__error">{#if typeof error === 'function'}{@render error()}{:else}{error}{/if}</div>
  {/if}
</div>
