<template>
  <DemoUnavailable v-if="failed" />
  <div v-else ref="el" class="react-island"></div>
</template>

<script lang="ts" setup>
import type { ComponentType } from 'react';
import type { Root } from 'react-dom/client';
import { onBeforeUnmount, onMounted, ref } from 'vue';

import { registerIcons } from '../icons';
import type { DemoLoader } from '../registry';
import DemoUnavailable from './DemoUnavailable.vue';

const props = defineProps<{ loader: DemoLoader }>();

const el = ref<HTMLElement>();
const failed = ref(false);
let root: Root | null = null;
let disposed = false;

onMounted(async () => {
  const modules = await Promise.all([
    props.loader(),
    import('react'),
    import('react-dom/client'),
    import('@iconify/react'),
  ]).catch(() => null);
  if (disposed || !el.value) return;
  if (!modules) {
    failed.value = true;
    return;
  }
  const [mod, { createElement }, { createRoot }, { addCollection }] = modules;
  registerIcons(addCollection);
  root = createRoot(el.value);
  root.render(createElement(mod.default as ComponentType));
});

onBeforeUnmount(() => {
  disposed = true;
  // detach asynchronously so React doesn't warn about unmounting during render
  const current = root;
  root = null;
  queueMicrotask(() => current?.unmount());
});
</script>
