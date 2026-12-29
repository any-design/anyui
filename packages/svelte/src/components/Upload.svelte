<script lang="ts">
  import { activateOnKey } from '../internal/a11y.js';
  let {
    status = 'default',
    clickable = true,
    disabled = false,
    multiple = false,
    accept = undefined,
    class: className = '',
    children = undefined,
    dragging = undefined,
    uploading = undefined,
    error = undefined,
    success = undefined,
    onUpload = undefined,
  } = $props();
  let inputEl = $state<HTMLInputElement>();
  let isDragging = $state(false);
  $effect(() => {
    if (disabled) isDragging = false;
  });
  const choose = () => {
    if (!clickable || disabled) return;
    inputEl?.click();
  };
  const emitUpload = (files?: FileList | null) => {
    const file = files?.[0];
    if (file) onUpload?.(file);
  };
  const handleChange = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file && clickable && !disabled) onUpload?.(file);
  };
  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    isDragging = false;
    if (!disabled) emitUpload(event.dataTransfer?.files);
  };
</script>

<!-- role="button" is conditional on `clickable`, which the linter cannot follow -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="a-upload {clickable ? 'a-upload--clickable' : ''} {disabled ? 'a-upload--disabled' : ''} {className}"
  role={clickable ? 'button' : undefined}
  tabindex={clickable && !disabled ? 0 : undefined}
  aria-disabled={clickable && disabled ? true : undefined}
  onclick={(event) => { if (event.target !== inputEl) choose(); }}
  ondragenter={(event) => {
    if (!disabled) isDragging = true;
    event.preventDefault();
  }}
  ondragover={(event) => event.preventDefault()}
  ondragleave={(event) => {
    if (event.currentTarget.contains(event.relatedTarget as Node)) return;
    isDragging = false;
  }}
  ondrop={handleDrop}
  onkeydown={(event) => {
    if (event.target !== event.currentTarget || !clickable || disabled) return;
    activateOnKey(event, choose);
  }}
>
  <input bind:this={inputEl} type="file" hidden disabled={disabled || !clickable} {multiple} {accept} onchange={handleChange} />
  {#if isDragging && !disabled && dragging}
    {@render dragging?.()}
  {:else if status === 'uploading' && uploading}
    {@render uploading?.()}
  {:else if status === 'error' && error}
    {@render error?.()}
  {:else if status === 'success' && success}
    {@render success?.()}
  {:else}
    {@render children?.()}
  {/if}
</div>
