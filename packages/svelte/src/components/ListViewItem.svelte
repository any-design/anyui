<script lang="ts">
  import { getContext } from 'svelte';
  let {
    selected = false,
    label = '',
    type = '',
    itemHeight = undefined,
    class: className = '',
    children = undefined,
    onClick = undefined,
  } = $props();
  const listView = getContext<any>('anyui-list-view') ?? {};
  const formatStyleSize = (value: string | number | undefined) => (typeof value === 'number' ? value + 'px' : value);
  const itemStyleType = $derived(type || listView.type || 'borderless');
  const formattedHeight = $derived(formatStyleSize(itemHeight ?? listView.itemHeight));
  const uid = $props.id();
  const labelId = 'a-list-row-' + uid;
  const hasLabel = $derived(Boolean(label));
</script>

<div
  class="a-list-view-item {itemStyleType ? 'a-list-view-item--' + itemStyleType : ''} {hasLabel ? 'a-list-view-item--has-label' : ''} {selected ? 'a-list-view-item--selected' : ''} {className}"
  style:height={formattedHeight}
>
  {#if onClick}
    <button type="button" class="a-list-view-item__action" aria-labelledby={labelId} onclick={onClick}></button>
  {/if}
  {#if hasLabel}
    <span id={labelId} class="a-list-view-item__label">{label}</span>
  {/if}
  {#if hasLabel || onClick}
    <div id={hasLabel ? undefined : labelId} class="a-list-view-item__content">{@render children?.()}</div>
  {:else}
    {@render children?.()}
  {/if}
</div>
