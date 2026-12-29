<script lang="ts" generics="T extends RawVirtualListItem<unknown>">
  import type { Snippet } from 'svelte';
  import { onDestroy, onMount, tick, untrack } from 'svelte';
  import { createRowResizeObserver, virtualRange } from '../internal/virtualRange.js';
  import { SvelteMap } from 'svelte/reactivity';
  import type { RawVirtualListItem, VirtualListItem } from '../types';
  let {
    items = [] as T[],
    buffer = 1200,
    estimatedItemHeight = undefined,
    ignoreInvisibleItems = false,
    'aria-label': label = 'Virtual list',
    'aria-labelledby': labelledBy = undefined,
    tabindex = 0,
    class: className = '',
    children = undefined as Snippet<[VirtualListItem<T>, number]> | undefined,
  } = $props();
  let containerEl = $state<HTMLDivElement>();
  let containerHeight = $state(0);
  let scrollTop = $state(0);
  let resizeObserver: ResizeObserver | undefined;
  const itemNodes = new Map<string, HTMLElement>();
  const heightMap = new SvelteMap<string, number>();
  $effect(() => {
    const ids = new Set(items.map((item) => String(item.id)));
    untrack(() => {
      for (const id of heightMap.keys()) if (!ids.has(id)) heightMap.delete(id);
    });
  });
  const fallbackHeight = $derived.by(() => {
    if (estimatedItemHeight && Number.isFinite(estimatedItemHeight) && estimatedItemHeight > 0) return estimatedItemHeight;
    let min = Infinity;
    for (const height of heightMap.values()) if (height > 0 && height < min) min = height;
    return Number.isFinite(min) ? min : 64;
  });
  const itemHeights = $derived(items.map((item: any) => {
    const measured = heightMap.get(String(item.id));
    if (measured !== undefined) return measured;
    if (typeof item.height === 'number' && Number.isFinite(item.height) && item.height >= 0) return item.height;
    return fallbackHeight;
  }));
  const prefixHeights = $derived(itemHeights.reduce((result, height) => {
    result.push(result[result.length - 1] + height);
    return result;
  }, [0] as number[]));
  const totalHeight = $derived(prefixHeights[prefixHeights.length - 1] ?? 0);
  const visibleRange = $derived(virtualRange(prefixHeights, scrollTop, containerHeight, buffer));
  const displayItems = $derived(items.slice(visibleRange.start, visibleRange.end).map((item, index) => {
    const listIndex = visibleRange.start + index;
    return {
      ...item,
      __listIndex: listIndex,
      __itemHeight: itemHeights[listIndex],
      __itemScrollTop: prefixHeights[listIndex],
    };
  }));
  const firstItemTop = $derived(prefixHeights[visibleRange.start] ?? 0);
  function setItemNode(node: HTMLElement, id: string) {
    itemNodes.set(id, node);
    resizeObserver?.observe(node);
    if (typeof ResizeObserver === 'undefined') measureNode(node);
    return {
      destroy() {
        resizeObserver?.unobserve(node);
        itemNodes.delete(id);
      },
    };
  }
  function measureNode(node: HTMLElement) {
    const id = node.dataset.id;
    if (!id || itemNodes.get(id) !== node) return;
    if (ignoreInvisibleItems && getComputedStyle(node).display === 'none') return;
    const height = node.getBoundingClientRect().height;
    if (!isFinite(height) || height <= 0 || heightMap.get(id) === height) return;
    heightMap.set(id, height);
  }
  export function refreshDisplay() {
    scrollTop = containerEl?.scrollTop ?? 0;
  }
  export function refresh() {
    heightMap.clear();
    tick().then(() => itemNodes.forEach(measureNode));
  }
  export function scrollTo(top: number) {
    if (containerEl) containerEl.scrollTop = top;
  }
  export function scrollToItem(idOrFunc: string | ((item: VirtualListItem<T>) => boolean)) {
    const targetIndex =
      typeof idOrFunc === 'function'
        ? items.findIndex((item, listIndex) =>
            idOrFunc({
              ...item,
              __listIndex: listIndex,
              __itemHeight: itemHeights[listIndex],
              __itemScrollTop: prefixHeights[listIndex],
            } as VirtualListItem<T>),
          )
        : items.findIndex((item) => item.id === idOrFunc);
    if (targetIndex < 0) return;
    scrollTo(prefixHeights[targetIndex] ?? 0);
  }
  export function scrollToBottom() {
    if (containerEl) containerEl.scrollTop = containerEl.scrollHeight;
  }
  export function getContainer() {
    return containerEl;
  }
  onMount(() => {
    if (typeof ResizeObserver !== 'undefined') {
      const containerObserver = new ResizeObserver(([entry]) => {
        if (entry) containerHeight = entry.contentRect.height;
      });
      if (containerEl) {
        containerObserver.observe(containerEl);
        containerHeight = containerEl.clientHeight;
      }
      resizeObserver = createRowResizeObserver((entries) => {
        for (const { target } of entries) measureNode(target as HTMLElement);
      });
      itemNodes.forEach((node) => resizeObserver?.observe(node));
      return () => {
        containerObserver.disconnect();
        resizeObserver?.disconnect();
      };
    }
    containerHeight = containerEl?.clientHeight ?? 0;
    return undefined;
  });
  $effect(() => {
    if (typeof ResizeObserver !== 'undefined') return;
    void displayItems;
    untrack(() => itemNodes.forEach(measureNode));
  });
  onDestroy(() => {
    resizeObserver?.disconnect();
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard scrolling) -->
<div role="group" {tabindex} aria-label={label} aria-labelledby={labelledBy} bind:this={containerEl} class="a-virtual-list {className}" onscroll={refreshDisplay}>
  <div class="a-virtual-list__inner a-scroll-shadows" style:height={totalHeight + 'px'}>
    <div class="a-virtual-list__filler" style:transform={'translateY(' + firstItemTop + 'px)'}>
      {#each displayItems as item (item.id)}
        <div
          use:setItemNode={String(item.id)}
          class="a-virtual-list__item"
          data-index={item.__listIndex}
          data-id={item.id}
        >{#if children}{@render children(item, item.__listIndex)}{:else}{item.id}{/if}</div>
      {/each}
    </div>
  </div>
</div>
