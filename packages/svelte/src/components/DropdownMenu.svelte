<script lang="ts">
  import Icon from '@iconify/svelte';
  import Popper from './Popper.svelte';
  import type { APopperTriggerType, DropdownMenuItem } from '../types';
  let {
    items = [] as DropdownMenuItem[],
    triggerType = 'click' as APopperTriggerType,
    placement = 'bottom-start',
    disabled = false,
    hideAfterClick = true,
    width = undefined as number | string | undefined,
    offset = 12,
    hideDelay = 100,
    zIndex = 3000,
    appendToBody = true,
    popupClass = '',
    menuClass = '',
    group = '',
    class: className = '',
    children = undefined,
    item: itemSnippet = undefined,
    onCommand = undefined,
    onVisibleChange = undefined,
  } = $props();
  let popper = $state<any>();
  const formatStyleSize = (value: string | number | undefined) => (typeof value === 'number' ? value + 'px' : value);
  const minWidth = $derived(width === undefined ? undefined : formatStyleSize(width));
  const command = (menuItem: DropdownMenuItem) => {
    if (menuItem.disabled) return;
    if (hideAfterClick) popper?.hide?.();
    onCommand?.(menuItem.command, menuItem);
  };
</script>

<Popper
  kind="menu"
  bind:this={popper}
  class={className}
  {triggerType}
  {disabled}
  {placement}
  {offset}
  {hideDelay}
  {zIndex}
  {appendToBody}
  {popupClass}
  {group}
  onPopupStatusChanged={(visible: boolean) => onVisibleChange?.(visible)}
>
  {@render children?.()}
  {#snippet popup()}
    <div class="a-dropdown-menu {menuClass}" style:min-width={minWidth}>
      {#each items as menuItem, index}
        <div class="a-dropdown-menu__item-wrapper {menuItem.divided && index > 0 ? 'a-dropdown-menu__item-wrapper--divided' : ''}">
          <!-- svelte-ignore a11y_click_events_have_key_events (menu keyboard handling is delegated to Popper) -->
          <div
            class="a-dropdown-menu__item {menuItem.danger && !menuItem.disabled ? 'a-dropdown-menu__item--danger' : ''} {menuItem.disabled ? 'a-dropdown-menu__item--disabled' : ''}"
            role="menuitem"
            aria-disabled={menuItem.disabled || undefined}
            tabindex="-1"
            onclick={() => command(menuItem)}
          >
            {#if itemSnippet}{@render itemSnippet(menuItem)}{:else}
              {#if menuItem.icon}<Icon class="a-dropdown-menu__icon" icon={menuItem.icon} />{/if}
              <span class="a-dropdown-menu__label">{menuItem.label}</span>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/snippet}
</Popper>
