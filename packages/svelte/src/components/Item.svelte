<script lang="ts">
  let {
    title = '',
    description = '',
    clickable = false,
    href = '',
    size = 'default',
    disabled = false,
    variant = 'default',
    class: className = '',
    children = undefined,
    media = undefined,
    actions = undefined,
    onClick = undefined,
  } = $props();
  const interactive = $derived((clickable || Boolean(href)) && !disabled);
  const isLink = $derived(Boolean(href) && !disabled);
  const classes = $derived(
    'a-item ' +
      (size === 'small' ? 'a-item--small ' : '') +
      (variant === 'outline' ? 'a-item--outline ' : '') +
      (interactive ? 'a-item--clickable ' : '') +
      (disabled ? 'a-item--disabled ' : '') +
      className,
  );
  const handleClick = (event: MouseEvent) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
</script>

{#snippet inner()}
  {#if media}<div class="a-item__media">{@render media()}</div>{/if}
  <div class="a-item__content">
    {#if children}
      {@render children()}
    {:else}
      {#if title}<div class="a-item__title">{title}</div>{/if}
      {#if description}<div class="a-item__description">{description}</div>{/if}
    {/if}
  </div>
{/snippet}

<div class={classes} aria-disabled={disabled || undefined}>
  {#if isLink}
    <a class="a-item__main" {href} onclick={handleClick}>{@render inner()}</a>
  {:else if interactive}
    <div
      class="a-item__main"
      role="button"
      tabindex="0"
      onclick={handleClick}
      onkeydown={(event) => {
        if (event.target !== event.currentTarget || event.repeat) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
    >{@render inner()}</div>
  {:else}
    <div class="a-item__main">{@render inner()}</div>
  {/if}
  {#if actions}<div class="a-item__actions" inert={disabled}>{@render actions()}</div>{/if}
</div>
