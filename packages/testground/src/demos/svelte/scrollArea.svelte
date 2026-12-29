<script lang="ts">
  import { ScrollArea, ScrollFade } from '@any-design/anyui-svelte';

  const rows = Array.from({ length: 30 }, (_, index) => index + 1);
  const cols = Array.from({ length: 24 }, (_, index) => index + 1);
  const fadeOptions = { size: 28, reveal: 72 };
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Fixed Height</div>
    <div class="demo-row">
      <ScrollArea aria-label="Rows" height={220} scrollFade class="scroll-demo">
        {#each rows as row (row)}
          <div class="scroll-demo__row">Row {row}</div>
        {/each}
      </ScrollArea>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Horizontal</div>
    <div class="demo-row">
      <ScrollArea aria-label="Items" height={80} horizontal scrollFade={fadeOptions} class="scroll-demo scroll-demo--wide">
        <div class="scroll-demo__strip">
          {#each cols as col (col)}
            <div class="scroll-demo__chip">Item {col}</div>
          {/each}
        </div>
      </ScrollArea>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">ScrollFade Wrapper</div>
    <div class="demo-row">
      <ScrollFade aria-label="Fading rows" height={160} size={36} class="scroll-demo">
        {#each rows as row (row)}
          <div class="scroll-demo__row">Fade row {row}</div>
        {/each}
      </ScrollFade>
    </div>
  </div>
</div>

<style>
  :global(.scroll-demo) {
    width: 320px;
    border: 1px solid var(--border);
    border-radius: var(--a-radius, 14px);
    background: var(--a-surface, var(--bg-bright));
  }

  :global(.scroll-demo--wide) {
    width: 420px;
  }

  .scroll-demo__row {
    padding: 10px 16px;
    border-bottom: 1px solid var(--line);
  }

  .scroll-demo__strip {
    display: flex;
    gap: 8px;
    padding: 16px;
  }

  .scroll-demo__chip {
    flex-shrink: 0;
    padding: 8px 16px;
    border-radius: var(--a-radius-full, 999px);
    background: var(--bg-semi-dark);
    white-space: nowrap;
  }
</style>
