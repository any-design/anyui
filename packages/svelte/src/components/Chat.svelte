<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { followChat } from '../internal/chat.js';
  import type { AChatMessage } from '../types';
  import VirtualList from './VirtualList.svelte';
  let {
    messages = [] as AChatMessage[],
    class: className = '',
    style = '',
    'aria-label': label = 'Chat messages',
    children = undefined,
    message = undefined as Snippet<[AChatMessage]> | undefined,
  } = $props();
  const items = $derived(messages.map((entry) => ({ id: String(entry.id), message: entry })));
  let list: { getContainer(): HTMLDivElement | undefined };
  let transcript: ReturnType<typeof followChat> | undefined;
  onMount(() => {
    const viewport = list.getContainer();
    if (viewport) transcript = followChat(viewport);
    return () => transcript?.destroy();
  });
  $effect(() => {
    void messages.length;
    void messages.at(-1)?.id;
    transcript?.latest();
  });
</script>

<div class="a-chat {className}" {style}>
  <VirtualList bind:this={list} {items} aria-label={label} estimatedItemHeight={88}>
    {#snippet children(item)}
      <div class="a-chat__message {item.message.role === 'self' ? 'a-chat__message--self' : 'a-chat__message--target'}">
        <div class="a-chat__content">
          <pre>{#if message}{@render message(item.message)}{:else}{item.message.content}{/if}</pre>
        </div>
      </div>
    {/snippet}
  </VirtualList>
  {@render children?.()}
</div>
