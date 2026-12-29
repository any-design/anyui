<script lang="ts">
  import Icon from '@iconify/svelte';
  import { currentPage, pageCount, paginationPages, revealCurrent } from '../internal/pagination.js';
  import type { PaginationMeta } from '../types';
  let {
    pagination = $bindable({ current: 1, pageSize: 10, total: 0 } as PaginationMeta),
    shape = 'rounded',
    siblingCount = 1,
    boundaryCount = 1,
    prevIcon = 'uil:angle-left',
    nextIcon = 'uil:angle-right',
    class: className = '',
    onUpdatePagination = undefined,
    onChange = undefined,
  } = $props();
  const totalPages = $derived(pageCount(pagination.total, pagination.pageSize));
  const active = $derived(currentPage(totalPages, pagination.current));
  let container: HTMLDivElement;
  $effect(() => {
    pages;
    active;
    revealCurrent(container);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => revealCurrent(container));
    observer.observe(container);
    return () => observer.disconnect();
  });
  const pages = $derived(paginationPages(totalPages, active, siblingCount, boundaryCount));
  const update = (current: number) => {
    const next = { ...pagination, current };
    pagination = next;
    onUpdatePagination?.(next);
    onChange?.(next);
  };
</script>

<div class="a-pagination a-pagination--shape-{shape} {className}">
  <button type="button" class="a-pagination__guide a-pagination__prev" aria-label="Previous page"
    disabled={active <= 1} onclick={() => update(active - 1)}>
    <Icon icon={prevIcon} />
  </button>
  <div bind:this={container} class="a-pagination__pages">
    {#each pages as page (page)}
      {#if typeof page === 'number'}
        <button type="button" class="a-pagination__page"
          class:a-pagination__page--selected={page === active}
          aria-current={page === active ? 'page' : undefined}
          onclick={() => update(page)}><span>{page}</span></button>
      {:else}
        <span aria-hidden="true" class="a-pagination__page a-pagination__page--disabled">…</span>
      {/if}
    {/each}
  </div>
  <button type="button" class="a-pagination__guide a-pagination__next" aria-label="Next page"
    disabled={active >= totalPages} onclick={() => update(active + 1)}>
    <Icon icon={nextIcon} />
  </button>
</div>
