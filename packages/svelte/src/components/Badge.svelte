<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import { badgeText } from '../internal/badge.js';

  type Props = HTMLAttributes<HTMLSpanElement> & {
    count?: number;
    max?: number;
    showZero?: boolean;
    dot?: boolean;
    label?: string;
  };

  let { count, max = 99, showZero = false, dot = false, label, children, class: className, ...attrs }: Props = $props();
  const text = $derived(badgeText(count, max, showZero, dot));
</script>

<span {...attrs} class={['a-badge', className]}>
  {@render children?.()}
  {#if text !== null}
    <span class="a-badge__mark" class:a-badge__mark--dot={dot} class:a-badge__mark--attached={!!children}>
      <span aria-hidden="true">{text}</span>
      {#if label || !dot}<span class="a-badge__description">{label || count}</span>{/if}
    </span>
  {/if}
</span>
