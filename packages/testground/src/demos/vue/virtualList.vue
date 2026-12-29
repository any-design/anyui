<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">{{ list.length.toLocaleString('en-US') }} Items</div>
      <div class="demo-row">
        <a-button size="small" @click="list = []">Clear list</a-button>
        <a-button size="small" @click="reset(false)">Reset list</a-button>
        <a-button size="small" @click="expandedFirst = !expandedFirst">Resize first row</a-button>
        <a-button size="small" @click="list = [...list].reverse()">Reverse list</a-button>
        <a-button size="small" @click="reset(true)">Compact rows</a-button>
        <a-button size="small" @click="append">Append 400 rows</a-button>
        <a-button size="small" @click="view?.scrollToBottom()">Jump to end</a-button>
      </div>
      <div class="virtual-container">
        <a-virtual-list ref="view" :key="String(compact)" :items="list" :estimated-item-height="compact ? 100 : undefined">
          <template #default="scope">
            <div
              class="virtual-item"
              :class="{ 'virtual-item--compact': compact }"
              :data-offset="scope.item.__itemScrollTop"
              :style="{
                height: `${scope.item.height + (scope.item.index === 0 && expandedFirst ? 120 : 0)}px`,
              }"
            >
              {{ scope.item.index }} ({{ scope.item.height }}px)
            </div>
          </template>
        </a-virtual-list>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import type { RawVirtualListItem } from '@/packages/virtualList/types';

const view = ref<{ scrollToBottom: () => void }>();
const compact = ref(false);
const expandedFirst = ref(false);
const createItems = (count: number, start = 0) =>
  Array.from({ length: count }, (_, offset): RawVirtualListItem<{ height: number; index: number }> => {
    const index = start + offset;
    return {
      id: String(index),
      height: compact.value ? 20 : 60 + ((index * 31) % 100),
      index,
    };
  });
const list = ref(createItems(10000));
const reset = (dense: boolean) => {
  compact.value = dense;
  expandedFirst.value = false;
  list.value = createItems(dense ? 100 : 10000);
};
const append = () => {
  list.value.push(...createItems(400, list.value.length));
};
</script>

<style lang="scss" scoped>
.virtual-container {
  position: relative;
  width: 100%;
  height: 320px;

  :deep(.virtual-item) {
    background: var(--primary-8);
    border: 1px solid var(--primary-12);
    color: var(--a-primary-text, var(--primary));
    font-size: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-sizing: border-box;
  }

  :deep(.virtual-item--compact) {
    padding: 0 8px;
    font-size: 12px;
  }
}
</style>
