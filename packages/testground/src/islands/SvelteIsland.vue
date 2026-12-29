<template>
  <DemoUnavailable v-if="failed" />
  <div v-else ref="el" class="svelte-island"></div>
</template>

<script lang="ts" setup>
import type { Component } from 'svelte';
import { onBeforeUnmount, onMounted, ref } from 'vue';

import { registerIcons } from '../icons';
import type { DemoLoader } from '../registry';
import DemoUnavailable from './DemoUnavailable.vue';

const props = defineProps<{ loader: DemoLoader }>();

const el = ref<HTMLElement>();
const failed = ref(false);
let cleanup: (() => void) | undefined;
let disposed = false;

onMounted(async () => {
  const modules = await Promise.all([
    props.loader(),
    import('svelte'),
    import('@iconify/svelte'),
  ]).catch(() => null);
  if (disposed || !el.value) return;
  if (!modules) {
    failed.value = true;
    return;
  }
  const [mod, { mount, unmount }, { addCollection }] = modules;
  registerIcons(addCollection);
  const instance = mount(mod.default as Component, { target: el.value });
  cleanup = () => { void unmount(instance); };
});

onBeforeUnmount(() => {
  disposed = true;
  cleanup?.();
});
</script>
