<template>
  <div class="preview-frame">
    <div
      class="preview-frame__render"
      :aria-busy="pending.size > 0 || undefined"
      :class="{ 'preview-frame__render--stack': previewItems.length > 1 }"
    >
      <template v-if="previewItems.length">
        <div
          v-for="item in previewItems"
          :key="item.key"
          class="preview-frame__demo"
          :inert="pending.has(item.key)"
        >
          <component
            :is="item.component"
            v-if="item.component && !failed.has(item.key)"
            @vue:mounted="item.onMounted"
          />
          <PreviewError v-else />
        </div>
      </template>
      <PreviewError v-else />
    </div>
    <div class="preview-frame__toolbar" :inert="!hydrated">
      <span class="preview-frame__label">{{
        currentLang === 'zh' ? '交互预览 · Vue' : 'Live preview · Vue'
      }}</span>
      <a-button
        class="preview-frame__toggle"
        size="small"
        round
        :aria-expanded="showCode"
        :icon="showCode ? 'ph:caret-up-bold' : 'ph:code-bold'"
        @click="showCode = !showCode"
      >
        {{ t(currentLang, showCode ? 'preview.hideCode' : 'preview.showCode') }}
      </a-button>
    </div>
    <a-collapse
      class="preview-frame__code-collapse"
      :visible="showCode"
      always-render
      :render-wait-time="0"
    >
      <div class="preview-frame__code-shell">
        <div v-if="codeHtml" class="preview-frame__code" v-html="codeHtml"></div>
        <pre
          v-else
          class="preview-frame__code preview-frame__code--plain"
        ><code>{{ code }}</code></pre>
      </div>
    </a-collapse>
  </div>
</template>

<script lang="ts" setup>
import { defineAsyncComponent, h, onMounted, reactive, ref, type Component, type VNode } from 'vue';

import registry from '../../.anyui-previews/registry';
import { t } from '../../i18n/lang';
import { useSiteLang } from './useSiteLang';

const props = withDefaults(
  defineProps<{
    previewKey?: string;
    previewKeys?: string[];
    code?: string;
    codeHtml?: string;
  }>(),
  {
    previewKey: '',
    previewKeys: () => [],
    code: '',
    codeHtml: '',
  },
);

// Astro shows server-rendered controls before each async example hydrates.
// Make them available to pointer and keyboard users only once listeners exist.
const pending = reactive(new Set<string>());
const failed = reactive(new Set<string>());
const hydrated = ref(false);
onMounted(() => { hydrated.value = true; });
const showCode = ref(false);
const { currentLang } = useSiteLang();

const PreviewError = {
  name: 'PreviewError',
  setup() {
    const { currentLang: errorLang } = useSiteLang();
    return () =>
      h('div', { class: 'preview-frame__fallback' }, [
        h('span', t(errorLang.value, 'preview.unavailable')),
      ]);
  },
};

const PreviewLoading = {
  setup() {
    const { currentLang: loadingLang } = useSiteLang();
    return () =>
      h(
        'div',
        { class: 'preview-frame__loading', role: 'status' },
        loadingLang.value === 'zh' ? '正在加载预览…' : 'Loading preview…',
      );
  },
};

const keys =
  props.previewKeys.length > 0 ? props.previewKeys : props.previewKey ? [props.previewKey] : [];

const importers: Partial<Record<string, () => Promise<{ default: Component }>>> = registry;
const previewItems = keys.map((key) => {
  const importer = importers[key];
  if (importer) pending.add(key);
  return {
    key,
    onMounted(node: VNode) {
      if (node.type !== PreviewLoading) pending.delete(key);
    },
    component: importer
      ? defineAsyncComponent({
          async loader() {
            try {
              return await importer();
            } catch (error) {
              if (import.meta.env.SSR) throw error;
              // A failed hydration never mounts Vue's async error component.
              // Replace the stale server markup with the localized fallback.
              failed.add(key);
              pending.delete(key);
              return PreviewError;
            }
          },
          loadingComponent: PreviewLoading,
          delay: 0,
        })
      : null,
  };
});
</script>
