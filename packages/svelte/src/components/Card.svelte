<script lang="ts">
  let {
    title = '',
    width = 240 as string | number,
    clean = false,
    link = '',
    class: className = '',
    children = undefined,
    header = undefined,
    footer = undefined,
  } = $props();
  const formattedWidth = $derived(typeof width === 'number' || /^\d+$/.test(width) ? width + 'px' : width);
  const hasHeader = $derived(Boolean(title || header));
  const hasFooter = $derived(Boolean(footer));
</script>

<svelte:element this={link ? 'a' : 'div'} class="a-card {link ? 'a-card--has-link' : ''} {clean ? 'a-card--clean' : ''} {className}" href={link || undefined} style:width={formattedWidth}>
  {#if hasHeader}
    <div class="a-card-header">
      {#if title}<span class="a-card-header__title">{title}</span>{/if}
      {@render header?.()}
    </div>
  {/if}
  <div class="a-card-body" class:a-card-body--no-header={!hasHeader} class:a-card-body--no-footer={!hasFooter}>
    {@render children?.()}
  </div>
  {#if hasFooter}
    <div class="a-card-footer">{@render footer?.()}</div>
  {/if}
</svelte:element>
