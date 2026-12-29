<template>
  <div class="hero__actions">
    <a href="/docs/getting-started" @click="handleDocsClick">
      <span class="a-button a-button--gradient a-button--round a-button--icon a-button--icon-trailing">
        <span class="a-button__inner">Get Started</span>
        <Icon icon="ri:arrow-right-line" />
      </span>
    </a>
    <a href="/testground/" class="hero__action-testground" data-astro-reload>
      <span class="a-button a-button--default a-button--round a-button--icon a-button--icon-trailing">
        <span class="a-button__inner">Open Testground</span>
        <Icon icon="ri:flask-line" />
      </span>
    </a>
  </div>

  <div class="hero__install">
    <code>pnpm add @any-design/anyui</code>
    <a-button
      size="small"
      round
      :icon="copied ? 'ri:check-line' : 'ri:file-copy-line'"
      @click="copyInstall"
    >
      {{ copied ? 'Copied' : 'Copy' }}
    </a-button>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue';
import { navigate } from 'astro:transitions/client';
import { onBeforeUnmount, ref } from 'vue';

const copied = ref(false);
let resetTimer: number | undefined;

const isPlainLeftClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

const handleDocsClick = (event: MouseEvent) => {
  if (!isPlainLeftClick(event)) {
    return;
  }
  event.preventDefault();
  navigate('/docs/getting-started');
};

const copyInstall = async () => {
  const command = 'pnpm add @any-design/anyui';
  try {
    await navigator.clipboard.writeText(command);
  } catch {
    const helper = document.createElement('textarea');
    helper.value = command;
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
  }
  copied.value = true;
  window.clearTimeout(resetTimer);
  resetTimer = window.setTimeout(() => {
    copied.value = false;
  }, 1500);
};

onBeforeUnmount(() => {
  window.clearTimeout(resetTimer);
});
</script>
