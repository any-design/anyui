<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import type { BreadcrumbItem } from '../types';

  type Props = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
    items?: readonly BreadcrumbItem[];
    label?: string;
  };
  let { items = [], label = 'Breadcrumb', class: className, ...attrs }: Props = $props();
</script>

{#if items.length}
  <nav aria-label={label} {...attrs} class={['a-breadcrumb', className]}>
    <ol role="list">
      {#each items as item, index}
        {@const current = index === items.length - 1 ? 'page' : undefined}
        <li>
          {#if item.href}
            <a href={item.href} aria-current={current}>{item.label}</a>
          {:else}
            <span aria-current={current}>{item.label}</span>
          {/if}
        </li>
      {/each}
    </ol>
  </nav>
{/if}
