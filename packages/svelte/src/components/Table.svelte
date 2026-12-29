<script lang="ts">
  import { onMount } from 'svelte';
  import { activateOnKey, observeTableScroll } from '../internal/a11y.js';
  import Empty from './Empty.svelte';
  import type { TableColumn, TableRow } from '../types';
  // A clean data table with surface treatment.
  let {
    columns = [] as TableColumn[],
    data = [] as TableRow[],
    striped = false,
    hoverable = true,
    round = true,
    emptyText = 'No data',
    class: className = '',
    empty = undefined,
    renderCell = undefined,
    onRowClick = undefined,
  } = $props();

  let container: HTMLDivElement;
  onMount(() => observeTableScroll(container));

  const getColWidth = (column: TableColumn) => {
    if (column.width === undefined) return undefined;
    return typeof column.width === 'number' ? column.width + 'px' : column.width;
  };

  const getCellAlign = (column: TableColumn) =>
    column.align && column.align !== 'left' ? column.align : undefined;

  const formatCell = (value: unknown) => (value === null || value === undefined ? '' : String(value));
</script>

<div
  bind:this={container}
  class="a-table {striped ? 'a-table--striped' : ''} {hoverable ? 'a-table--hoverable' : ''} {round ? 'a-table--round' : ''} {className}"
>
  <table class="a-table__inner">
    <colgroup>
      {#each columns as column (column.key)}
        <col style:width={getColWidth(column)} />
      {/each}
    </colgroup>
    <thead>
      <tr>
        {#each columns as column (column.key)}
          <th scope="col" class="a-table__th" style:text-align={getCellAlign(column)}>{column.title}</th>
        {/each}
      </tr>
    </thead>
    {#if data.length}
      <tbody>
        {#each data as row, index}
          <tr
            class="a-table__row"
            tabindex={onRowClick ? 0 : undefined}
            onclick={() => onRowClick?.(row, index)}
            onkeydown={(event) => {
              if (onRowClick && event.target === event.currentTarget) {
                activateOnKey(event, () => onRowClick?.(row, index));
              }
            }}
          >
            {#each columns as column (column.key)}
              <td class="a-table__td" style:text-align={getCellAlign(column)}>
                {#if renderCell}{@render renderCell(column, row, row[column.key], index)}{:else}{formatCell(row[column.key])}{/if}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    {/if}
  </table>
  {#if !data.length}
    <div class="a-table__empty">
      {#if empty}{@render empty()}{:else}<Empty text={emptyText} />{/if}
    </div>
  {/if}
</div>
