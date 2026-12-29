<template>
  <div class="tg" data-testid="testground-root">
    <div class="tg__backdrop" aria-hidden="true"></div>

    <aside class="tg-sidebar">
      <div class="tg-sidebar__brand">
        <img class="logo" src="/logo.svg" alt="AnyUI" />
        <span class="version">v{{ version }}</span>
      </div>
      <div class="tg-sidebar__search">
        <input
          v-model="keyword"
          type="text"
          aria-label="Search components"
          placeholder="Search components..."
        />
      </div>
      <nav class="tg-sidebar__nav">
        <a
          v-for="entry in filteredEntries"
          :key="entry.id"
          :class="{
            'tg-sidebar__item': true,
            'tg-sidebar__item--active': entry.id === selectedId,
          }"
          data-testid="component-nav-item"
          :data-component-id="entry.id"
          :href="`#${entry.id}`"
          :aria-current="entry.id === selectedId ? 'page' : undefined"
        >
          <span>{{ entry.title }}</span>
          <span class="badges">
            <span v-if="entry.vue" class="dot dot--vue"></span>
            <span v-if="entry.react" class="dot dot--react"></span>
            <span v-if="entry.svelte" class="dot dot--svelte"></span>
          </span>
        </a>
      </nav>
      <select
        class="tg-sidebar__picker"
        aria-label="Select component"
        :value="selectedId"
        @change="select(($event.target as HTMLSelectElement).value)"
      >
        <option v-for="entry in registry" :key="entry.id" :value="entry.id">
          {{ entry.title }}
        </option>
      </select>
      <div class="tg-sidebar__footer">
        <span>Any Design</span>
        <div class="tg-sidebar__links">
          <a href="/docs/getting-started">Docs</a>
          <a href="https://github.com/any-design/anyui" target="_blank" aria-label="GitHub">
            <Icon icon="mdi:github" />
          </a>
        </div>
      </div>
    </aside>

    <main class="tg-main">
      <header class="tg-topbar">
        <span class="tg-topbar__title" data-testid="selected-title">{{
          selected?.title ?? 'Welcome'
        }}</span>
        <div class="tg-topbar__group">
          <button
            type="button"
            v-for="framework in FRAMEWORKS"
            :key="framework"
            :class="['tg-chip', `tg-chip--${framework}`, { 'tg-chip--on': enabled[framework] }]"
            :data-testid="`framework-toggle-${framework}`"
            :data-enabled="enabled[framework]"
            :aria-pressed="enabled[framework]"
            :disabled="enabled[framework] && activeFrameworks.length === 1"
            @click="toggleFramework(framework)"
          >
            <span class="dot"></span>
            {{ FRAMEWORK_LABELS[framework] }}
          </button>
        </div>
        <div class="tg-topbar__group">
          <button
            type="button"
            :class="['tg-chip', { 'tg-chip--on': dark }]"
            data-testid="theme-toggle"
            :data-enabled="dark"
            :aria-pressed="dark"
            @click="dark = !dark"
          >
            <Icon :icon="dark ? 'ph:moon-bold' : 'ph:sun-bold'" />
            {{ dark ? 'Dark' : 'Light' }}
          </button>
          <button
            type="button"
            :class="['tg-chip', { 'tg-chip--on': glass }]"
            data-testid="glass-toggle"
            :data-enabled="glass"
            :aria-pressed="glass"
            @click="glass = !glass"
          >
            <Icon icon="ph:drop-bold" />
            Glass
          </button>
        </div>
      </header>

      <div class="tg-content" tabindex="0" role="region" aria-label="Component examples">
        <div
          v-if="selected"
          :key="selected.id"
          class="tg-content__grid"
          data-testid="demo-grid"
          :data-component-id="selected.id"
        >
          <section
            v-for="framework in activeFrameworks"
            :key="`${selected.id}-${framework}`"
            class="tg-panel"
            :data-testid="`framework-panel-${framework}`"
            :data-framework="framework"
            :data-component-id="selected.id"
          >
            <div class="tg-panel__header">
              <span :class="['dot', `dot--${framework}`]"></span>
              <span>{{ FRAMEWORK_LABELS[framework] }}</span>
            </div>
            <div class="tg-panel__body" :data-testid="`framework-panel-body-${framework}`">
              <template v-if="selected[framework]">
                <component :is="vueDemoFor(selected)" v-if="framework === 'vue'" />
                <ReactIsland v-else-if="framework === 'react'" :loader="selected.react!" />
                <SvelteIsland v-else :loader="selected.svelte!" />
              </template>
              <div v-else class="tg-panel__missing">
                No {{ FRAMEWORK_LABELS[framework] }} demo for this component yet — add
                <code>src/demos/{{ framework }}/{{ selected.id }}</code> to register one.
              </div>
            </div>
          </section>
        </div>
        <div v-else class="tg-content__empty">
          <span>Pick a component from the sidebar to preview it in all frameworks.</span>
        </div>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { Icon } from '@iconify/vue';
import {
  computed,
  defineAsyncComponent,
  type Component,
  onMounted,
  onBeforeUnmount,
  reactive,
  ref,
  watch,
} from 'vue';

import { version } from '../../../package.json';

import DemoUnavailable from './islands/DemoUnavailable.vue';
import ReactIsland from './islands/ReactIsland.vue';
import SvelteIsland from './islands/SvelteIsland.vue';
import { FRAMEWORKS, registry, type DemoEntry, type Framework } from './registry';

const FRAMEWORK_LABELS: Record<Framework, string> = {
  vue: 'Vue',
  react: 'React',
  svelte: 'Svelte',
};

const PREFS_KEY = 'anyui-testground-prefs';

const keyword = ref('');
const selectedId = ref('');
const dark = ref(false);
const glass = ref(false);
const enabled = reactive<Record<Framework, boolean>>({
  vue: true,
  react: true,
  svelte: true,
});

const filteredEntries = computed(() => {
  const search = keyword.value.trim().toLowerCase();
  if (!search) return registry;
  return registry.filter(
    (entry) =>
      entry.id.toLowerCase().includes(search) || entry.title.toLowerCase().includes(search),
  );
});

const selected = computed<DemoEntry | undefined>(() =>
  registry.find((entry) => entry.id === selectedId.value),
);

const activeFrameworks = computed(() => FRAMEWORKS.filter((framework) => enabled[framework]));

const vueDemoCache = new Map<string, ReturnType<typeof defineAsyncComponent>>();

const vueDemoFor = (entry: DemoEntry) => {
  if (!vueDemoCache.has(entry.id)) {
    vueDemoCache.set(entry.id, defineAsyncComponent(async () => {
      const mod = await entry.vue!().catch(() => null);
      if (mod) return mod.default as Component;
      vueDemoCache.delete(entry.id);
      return DemoUnavailable;
    }));
  }
  return vueDemoCache.get(entry.id);
};

const select = (id: string) => {
  selectedId.value = id;
  window.location.hash = `#${id}`;
};

const toggleFramework = (framework: Framework) => {
  // keep at least one framework visible
  const active = activeFrameworks.value;
  if (enabled[framework] && active.length === 1) return;
  enabled[framework] = !enabled[framework];
};

const persistPrefs = () => {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({ dark: dark.value, glass: glass.value, enabled: { ...enabled } }),
    );
  } catch {
    // Keep the current session usable when storage is unavailable.
  }
};

const restorePrefs = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
    if (typeof saved.dark === 'boolean') dark.value = saved.dark;
    if (typeof saved.glass === 'boolean') glass.value = saved.glass;
    FRAMEWORKS.forEach((framework) => {
      if (typeof saved.enabled?.[framework] === 'boolean') {
        enabled[framework] = saved.enabled[framework];
      }
    });
    if (!FRAMEWORKS.some((framework) => enabled[framework])) {
      enabled.vue = true;
    }
  } catch {
    // corrupted prefs — fall back to defaults
  }
};

watch(dark, (value) => {
  document.documentElement.setAttribute('theme', value ? 'dark' : 'light');
  persistPrefs();
});

watch(glass, (value) => {
  if (value) {
    document.documentElement.setAttribute('data-anyui-style', 'glass');
  } else {
    document.documentElement.removeAttribute('data-anyui-style');
  }
  persistPrefs();
});

watch(enabled, persistPrefs);

const applyHash = () => {
  const id = window.location.hash.replace(/^#/, '');
  if (id && registry.some((entry) => entry.id === id)) {
    selectedId.value = id;
  } else if (registry.length) {
    selectedId.value = registry[0].id;
  }
};

onMounted(() => {
  restorePrefs();
  document.documentElement.setAttribute('theme', dark.value ? 'dark' : 'light');
  if (glass.value) {
    document.documentElement.setAttribute('data-anyui-style', 'glass');
  }

  applyHash();
  window.addEventListener('hashchange', applyHash);
});
onBeforeUnmount(() => window.removeEventListener('hashchange', applyHash));
</script>
