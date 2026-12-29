<script lang="ts">
  let {
    width = 300 as string | number,
    noDefault = false,
    class: className = '',
    children = undefined,
  } = $props();
  const formatStyleSize = (value: string | number | undefined) => (typeof value === 'number' ? value + 'px' : value);
  const formattedWidth = $derived(noDefault && !width ? undefined : formatStyleSize(width));
</script>

<div class="a-layout-inner a-side {className}" style:width={formattedWidth}>{@render children?.()}</div>
