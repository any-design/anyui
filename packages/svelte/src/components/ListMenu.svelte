<script lang="ts">
  import ListMenuItem from './ListMenuItem.svelte';
  import type { AListMenuConfig, AListMenuDisplayItem, AListMenuItemConfig } from '../types';
  let {
    selectedVariant = 'soft',
    menu = [] as AListMenuConfig,
    modelValue = $bindable(undefined),
    class: className = '',
    children = undefined,
    onUpdateModelValue = undefined,
    onChange = undefined,
  } = $props();
  const toItem = (item: AListMenuItemConfig): AListMenuDisplayItem =>
    typeof item === 'string' ? { type: 'item', label: item, value: item } : { type: 'item', ...item, value: item.value ?? item.label };
  const normalizeMenu = (input: AListMenuConfig): AListMenuDisplayItem[] => {
    if (Array.isArray(input)) return input.map(toItem);
    return Object.entries(input).flatMap(([label, list]) => [
      ...(label ? [{ type: 'split' as const, label }] : []),
      ...list.map(toItem),
    ]);
  };
  const displayItems = $derived(normalizeMenu(menu));
  const update = (value: string | number | undefined) => {
    modelValue = value;
    onUpdateModelValue?.(value);
    onChange?.(value);
  };
</script>

<div class="a-list-menu a-list-menu--selected-{selectedVariant} {className}">
  {#each displayItems as item}
    {#if item.type === 'split' && item.label}
      <div class="a-list-menu__split"><span>{item.label}</span></div>
    {:else}
      <ListMenuItem
        class={item.className}
        selected={modelValue}
        value={item.value}
        text={item.label}
        onClick={() => update(item.value)}
      />
    {/if}
  {/each}
  {@render children?.()}
</div>
