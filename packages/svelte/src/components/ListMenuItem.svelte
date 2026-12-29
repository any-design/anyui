<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type Props = Omit<HTMLButtonAttributes, 'value' | 'type'> & {
    text?: string;
    value?: string | number;
    selected?: string | number;
    onClick?: HTMLButtonAttributes['onclick'];
  };
  let { text = '', value, selected, class: className, children, onClick, onclick, ...attrs }: Props = $props();
  const current = $derived(selected != null && selected === value);
</script>

<button
  {...attrs}
  type="button"
  class={['a-list-menu__item', current && 'a-list-menu__item--selected', className]}
  aria-current={current || undefined}
  onclick={onClick ?? onclick}
>
  {#if children}{@render children()}{:else}{text}{/if}
</button>
