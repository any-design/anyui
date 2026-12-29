<template>
  <div ref="containerRef" class="a-virtual-list" role="group" tabindex="0" :aria-label="String($attrs['aria-label'] || 'Virtual list')" @scroll.passive="onContainerScroll">
    <div class="a-virtual-list__inner a-scroll-shadows" :style="innerStyles">
      <template v-if="displayItems.length">
        <div
          ref="fillerRef"
          class="a-virtual-list__filler"
          :style="{
            transform: `translateY(${firstItemTop}px)`,
          }"
        >
          <a-virtual-list-item
            v-for="item in displayItems"
            :key="item.id"
            :item="item"
            @init-height="handleInitItemHeight"
          >
            <slot :item="item"></slot>
          </a-virtual-list-item>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup generic="T extends object" lang="ts">
/*
 * This component is a blazing fast virtual scroll list, which based on a binary indexed tree to search the scroll top, it's performance is excellent.
 * Unlike other components that have same functions, our virtual list will not query user to set a item height getter, it will measure the suitable item height automatically.
 * Also it support dynamic item height by default.
 */
import type { Ref } from 'vue';
import {
  ref,
  computed,
  provide,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
  markRaw,
  onActivated,
  onDeactivated,
  onBeforeMount,
} from 'vue';

import { createRowResizeObserver } from '../../../../svelte/src/internal/virtualRange.js';
import AVirtualListItem from './AVirtualListItem.vue';
import BinaryIndexedTree from './BinaryIndexedTree';
import type { RawVirtualListItem, VirtualListItem } from './types';

const props = withDefaults(
  defineProps<{
    items?: RawVirtualListItem<T>[];
    buffer?: number;
    estimatedItemHeight?: number;
    enableDeepWatch?: boolean;
    firstScreenThreshold?: number;
    preserveScrollTop?: boolean;
    ignoreInvisibleItems?: boolean;
    dynamicEstimatedHeight?: boolean;
  }>(),
  {
    // the data list which will be rendered in the virtual list, it will be passed to the AVirutalListItem component, and will be finally passed in your custom component. Be sure that all the item in the list will have an unique id.
    items: () => [] as RawVirtualListItem<T>[],
    // the scroll buffer of the list, larger number means more items will be rendered. this property accept a number in px.
    buffer: 1200,
    // if you already know the proper height of your item, you can set it here to skip the height measurement.
    estimatedItemHeight: undefined,
    // if true, the component will watch the items deeply.
    enableDeepWatch: false,
    // how many elements will be used for height measure
    firstScreenThreshold: 10,
    // whether the list preserve scroll top when component back to active
    preserveScrollTop: true,
    // if items turn to invisible, skip the calculation
    ignoreInvisibleItems: false,
    // if true, it will calculate estimated height dynamically when item height inited
    dynamicEstimatedHeight: true,
  },
);

defineSlots<{
  default?: (scope: { item: VirtualListItem<T> }) => unknown;
}>();

let transformedItems: VirtualListItem<T>[] = [];

// If component is not activated, some logic should be disabled
const componentActivated = ref(false);

// Before vue rfc #436 landed, this line remains any for safety scoped slots typings
const displayItems: Ref<VirtualListItem<T>[]> = ref([]);

// container layout related
const containerRef = ref<HTMLElement | undefined>();
const containerHeight = ref(0);
const fillerRef = ref<HTMLElement | undefined>();

const scrollHeight = ref(0);
const scrollTop = ref(0);
// first item scroll top value in display area
const firstItemTop = ref(0);

const biTree = ref<BinaryIndexedTree | undefined>();

// item layout related
const estimate = () => {
  const height = props.estimatedItemHeight;
  return height && Number.isFinite(height) && height > 0 ? height : 0;
};
const estimatedItemHeightRef = ref(estimate());
const sampleSize = () => Math.max(1, Math.floor(props.firstScreenThreshold) || 10);
let measuredHeights: number[] = [];

// is items refreshing now
const isRefreshing = ref(false);
const shouldScrollBottomWhenRefreshing = ref(false);

const innerStyles = computed(() => ({ height: `${scrollHeight.value}px` }));

// maps
let itemHeightMap: Record<string, number> = Object.create(null);
let itemIdIndexMap: Record<string, number> = Object.create(null);

const clearVars = () => {
  transformedItems = [];
  displayItems.value = [];
  itemIdIndexMap = Object.create(null);
  itemHeightMap = Object.create(null);
  biTree.value = undefined;
  scrollHeight.value = 0;
  firstItemTop.value = 0;
  scrollTop.value = 0;
  estimatedItemHeightRef.value = estimate();
  measuredHeights = [];
};

const refreshItems = ({
  refreshDisplay = true,
  stopAt,
}: { refreshDisplay?: boolean; stopAt?: number } = {}) => {
  // no any data
  if (!props.items?.length) {
    clearVars();
    return;
  }

  // compute new height map
  const newHeightMap: Record<string, number> = Object.create(null);
  const newItemIdIndexMap: Record<string, number> = Object.create(null);

  const items: VirtualListItem<T>[] = [];
  const itemHeightList: number[] = [];

  let cumulatedHeight = 0;

  for (let index = 0; index < props.items.length; index++) {
    const item = props.items[index];
    if (item.id == null || item.id === '') {
      console.warn('Item in virtual list should has an id.');
    }
    if (stopAt && index >= stopAt) {
      break;
    }
    const itemHeight = itemHeightMap[item.id] || estimatedItemHeightRef.value || 0;
    const additionalProperties = {
      __listIndex: index,
      __itemHeight: itemHeight,
      __itemScrollTop: cumulatedHeight,
    };
    newHeightMap[item.id] = itemHeight;
    newItemIdIndexMap[item.id] = index;
    cumulatedHeight += itemHeight;
    items.push({
      ...item,
      ...additionalProperties,
    });
    itemHeightList.push(itemHeight);
  }

  biTree.value = markRaw(new BinaryIndexedTree(itemHeightList));

  // reset the height map
  itemHeightMap = newHeightMap;
  itemIdIndexMap = newItemIdIndexMap;
  // set new items to vars
  transformedItems = items;
  scrollHeight.value = biTree.value.prefixSum();

  // recompute the items that should be displayed
  if (!refreshDisplay) {
    return;
  }

  refreshDisplayItems();
};

// which one is the first one to display in current viewport
const getDisplayStart = (startTop: number) => {
  let start = 0;
  let scrolledHeight = 0;
  if (biTree.value) {
    const match = biTree.value.findGe(startTop);
    start = Math.max((match < 0 ? transformedItems.length : match) - 1, 0);
    scrolledHeight = biTree.value.prefixSum(start);
  }
  return {
    start,
    scrolledHeight,
  };
};

let updateFrame: ReturnType<typeof requestAnimationFrame> | undefined;

const refreshDisplayItems = () => {
  if (updateFrame !== undefined) return;
  isRefreshing.value = true;
  const update = () => {
    scrollTop.value = containerRef.value?.scrollTop || 0;

    const buffer = Math.max(0, props.buffer || 0);
    const { start, scrolledHeight } = getDisplayStart(Math.max(0, scrollTop.value - buffer));
    const bottom = scrollTop.value + containerHeight.value + buffer;
    const visible: VirtualListItem<T>[] = [];
    let top = scrolledHeight;
    for (let index = start; index < transformedItems.length && top <= bottom; index++) {
      const item = transformedItems[index];
      // The tree changes after measurement. Refresh offsets only for the
      // visible slice so slot data stays accurate without walking the list.
      if (item.__itemScrollTop !== top) {
        transformedItems[index] = { ...item, __itemScrollTop: top };
      }
      visible.push(transformedItems[index]);
      top += item.__itemHeight;
    }
    displayItems.value = markRaw(visible);
    firstItemTop.value = scrolledHeight;

    if (shouldScrollBottomWhenRefreshing.value) {
      nextTick(() => {
        if (!containerRef.value || !componentActivated.value) {
          return;
        }
        containerRef.value.scrollTop = containerRef.value.scrollHeight;
        shouldScrollBottomWhenRefreshing.value = false;
      });
    }

    updateFrame = undefined;
    isRefreshing.value = false;
  };

  if (typeof window !== 'undefined' && componentActivated.value) {
    updateFrame = window.requestAnimationFrame(update);
  } else {
    update();
  }
};

const scrollDirection = ref<'up' | 'down' | undefined>(undefined);

let lastScrollTop = 0;
let scrollTimeout: ReturnType<typeof setTimeout> | undefined;

const onContainerScroll = () => {
  if (!containerRef.value) {
    return;
  }

  if (containerRef.value.scrollTop > lastScrollTop) {
    scrollDirection.value = 'down';
  } else if (containerRef.value.scrollTop < lastScrollTop) {
    scrollDirection.value = 'up';
  } else {
    scrollDirection.value = undefined;
  }

  lastScrollTop = containerRef.value.scrollTop;

  if (scrollTimeout) clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    scrollTimeout = undefined;
    scrollDirection.value = undefined;
    if (containerRef.value) lastScrollTop = containerRef.value.scrollTop;
  }, 300);

  refreshDisplayItems();
};

const handleInitItemHeight = ({ itemId, height }: { itemId?: string; height?: number } = {}) => {
  if (itemId == null || typeof height === 'undefined' || !isFinite(height)) {
    return;
  }

  const itemIndex = itemIdIndexMap[itemId];
  if (!transformedItems[itemIndex]) return;

  const oldHeight = itemHeightMap[itemId] || 0;
  if (height === oldHeight) {
    return;
  }
  itemHeightMap[itemId] = height;

  transformedItems[itemIndex].__itemHeight = height;

  const diff = height - oldHeight;
  scrollHeight.value += diff;

  // update diff to tree
  biTree.value?.update(itemIndex + 1, diff);

  // patch the scroll top to let scroll smoother
  if (scrollDirection.value === 'up' && containerRef.value && biTree.value &&
      biTree.value.prefixSum(itemIndex + 1) - diff <= scrollTop.value) {
    containerRef.value.scrollTop += diff;
    scrollTop.value = containerRef.value.scrollTop;
  }

  // Average actual positive measurements. Adding differences to a moving
  // estimate can produce negative heights when the initial estimate is high.
  if (props.dynamicEstimatedHeight && height > 0) {
    measuredHeights.push(height);
    if (measuredHeights.length >= sampleSize()) {
      estimatedItemHeightRef.value =
        measuredHeights.reduce((sum, current) => sum + current, 0) / measuredHeights.length;
      measuredHeights = [];
    }
  }

  refreshDisplayItems();
};

const onItemResized = (entries: ResizeObserverEntry[]) => {
  // if component is not activated, skip
  if (!componentActivated.value) return;

  let scrollHeightDiff = 0;
  let anchorDiff = 0;
  const anchorIndex = scrollDirection.value === 'up' && scrollTop.value > 0
    ? getDisplayStart(scrollTop.value).start
    : 0;
  let changed = false;

  // eslint-disable-next-line @typescript-eslint/prefer-for-of
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    let { height } = entry.contentRect;
    // the item is invisibie
    if (height <= 0) {
      height = 0;
    } else if (!isFinite(height)) {
      // skip some strange value
      continue;
    }
    const targetEl = entry.target as HTMLElement;
    const itemId = targetEl.dataset.id;
    if (!itemId) {
      throw new Error('Detect item resized but no item id found.');
    }
    const itemIndex = itemIdIndexMap[itemId];
    if (!transformedItems[itemIndex]) continue;
    if (!height && !containerRef.value?.getClientRects().length) continue;
    if (props.ignoreInvisibleItems) {
      const targetStyle = getComputedStyle(targetEl);
      if (targetStyle.display === 'none') {
        continue;
      }
    }
    const heightDiff = height - itemHeightMap[itemId];
    if (heightDiff === 0) {
      continue;
    }
    if (itemIndex < anchorIndex) {
      anchorDiff += heightDiff;
    }
    scrollHeightDiff += heightDiff;
    itemHeightMap[itemId] = height;
    transformedItems[itemIndex].__itemHeight = height;
    changed = true;

    biTree.value?.update(itemIndex + 1, heightDiff);
  }

  scrollHeight.value += scrollHeightDiff;
  if (anchorDiff && containerRef.value) {
    containerRef.value.scrollTop += anchorDiff;
    scrollTop.value = containerRef.value.scrollTop;
  }

  if (changed) refreshDisplayItems();
};

const createNoopResizeObserver = (): ResizeObserver =>
  ({
    observe() {},
    unobserve() {},
    disconnect() {},
  }) as ResizeObserver;

const itemResizeObserver =
  typeof ResizeObserver === 'undefined' ? createNoopResizeObserver() : createRowResizeObserver(onItemResized);

provide('getResizeObserver', itemResizeObserver);


const firstRender = () => {
  // no items
  if (!props.items?.length) {
    return;
  }
  if (estimatedItemHeightRef.value) {
    refreshItems();
    return;
  }
  // render the first screen elements
  refreshItems({ refreshDisplay: false, stopAt: sampleSize() });
  displayItems.value = transformedItems.slice(
    0,
    Math.min(props.items.length, sampleSize()),
  );
  // measure height of the first batch
  nextTick(() => {
    if (!componentActivated.value) return;
    const elements = fillerRef.value?.children;
    if (!elements) {
      // no children
      return;
    }
    const heights: number[] = [];
    // eslint-disable-next-line @typescript-eslint/prefer-for-of
    for (let i = 0; i < elements.length; i++) {
      if (!transformedItems[i]) continue;
      const { clientHeight } = elements[i];
      const itemHeight = isFinite(clientHeight) ? clientHeight : estimatedItemHeightRef.value;
      transformedItems[i].__itemHeight = itemHeight;
      itemHeightMap[transformedItems[i].id] = itemHeight;
      itemIdIndexMap[transformedItems[i].id] = i;
      heights.push(clientHeight);
    }
    // remove the sub pixel value
    const initialHeights = heights.filter((height) => height > 0);
    estimatedItemHeightRef.value = initialHeights.length ? Math.min(...initialHeights) : 64;
    // rerender the current screen
    refreshItems();
  });
};

if (estimatedItemHeightRef.value) refreshItems();

const containerResizeObserver =
  typeof ResizeObserver === 'undefined'
    ? createNoopResizeObserver()
    : new ResizeObserver((entries) => {
        const [container] = entries;
        // if component is not activated, should not mutate containerHeight here
        if (componentActivated.value) {
          containerHeight.value = container.contentRect.height;
          refreshDisplayItems();
        }
      });

// check if the container could be scrolled now
const checkContainerScrollState = () => {
  if (!containerRef.value) {
    return false;
  }
  if (isRefreshing.value) {
    shouldScrollBottomWhenRefreshing.value = true;
    return false;
  }
  return true;
};

let scrollToBottomTimeout: ReturnType<typeof setTimeout> | undefined;

const scrollTo = (top: number) => {
  if (!containerRef.value) {
    return false;
  }
  containerRef.value.scrollTop = top;
};

const scrollToItem = (idOrFunc: string | ((item: VirtualListItem<T>) => boolean)) => {
  let top = 0;
  const index = typeof idOrFunc === 'function'
    ? transformedItems.findIndex((item) => {
        const match = idOrFunc(item.__itemScrollTop === top ? item : { ...item, __itemScrollTop: top });
        top += item.__itemHeight;
        return match;
      })
    : itemIdIndexMap[idOrFunc];
  if (index === undefined || index < 0 || !biTree.value) return;
  scrollTo(biTree.value.prefixSum(index));
};

const scrollToBottom = () => {
  if (!checkContainerScrollState()) {
    return;
  }
  // scroll down for the first time
  containerRef.value!.scrollTop = containerRef.value!.scrollHeight;
  // Repeat after the last visible rows have reported their actual heights.
  if (scrollToBottomTimeout) clearTimeout(scrollToBottomTimeout);
  scrollToBottomTimeout = setTimeout(() => {
    scrollToBottomTimeout = undefined;
    if (!checkContainerScrollState()) {
      return;
    }
    containerRef.value!.scrollTop = containerRef.value!.scrollHeight;
  });
};

// expose methods
const getContainer = () => containerRef.value;

defineExpose({
  refresh: refreshItems,
  refreshDisplay: refreshDisplayItems,
  scrollToBottom,
  scrollToItem,
  scrollTo,
  getContainer,
});

let cancelWatch: ReturnType<typeof watch> | undefined;

const startWatchItems = () => {
  cancelWatch = watch(
    () => props.items,
    (newVal) => {
      if (estimatedItemHeightRef.value || !newVal?.length) refreshItems();
      else firstRender();
    },
    // Track array replacement/reordering without traversing every item's data.
    { deep: props.enableDeepWatch ? true : 1 },
  );
};

watch(
  () => props.enableDeepWatch,
  () => {
    if (cancelWatch) cancelWatch();
    startWatchItems();
  },
);

onBeforeMount(startWatchItems);

watch(() => props.estimatedItemHeight, () => {
  estimatedItemHeightRef.value = estimate();
  measuredHeights = [];
  itemHeightMap = Object.create(null);
  if (props.items?.length) firstRender();
});

onMounted(() => {
  componentActivated.value = true;
  // setup container
  if (!containerRef.value) {
    throw new Error('Cannot get the container reference.');
  }

  containerHeight.value = containerRef.value.clientHeight;
  containerResizeObserver.observe(containerRef.value, {
    box: 'border-box',
  });

  // initialize rendering
  firstRender();
});

onActivated(() => {
  componentActivated.value = true;
  if (containerRef.value) {
    if (props.preserveScrollTop) {
      containerRef.value.scrollTop = scrollTop.value;
    } else {
      scrollTo(0);
    }
  }
  // refresh items after activation
  nextTick(() => {
    if (!componentActivated.value) return;
    if (containerRef.value) {
      containerHeight.value = containerRef.value.clientHeight;
    }
    refreshDisplayItems();
  });
});

const cancelPendingWork = () => {
  if (updateFrame !== undefined) cancelAnimationFrame(updateFrame);
  if (scrollTimeout !== undefined) clearTimeout(scrollTimeout);
  if (scrollToBottomTimeout !== undefined) clearTimeout(scrollToBottomTimeout);
  updateFrame = undefined;
  scrollTimeout = undefined;
  scrollToBottomTimeout = undefined;
  isRefreshing.value = false;
  shouldScrollBottomWhenRefreshing.value = false;
  scrollDirection.value = undefined;
};

onDeactivated(() => {
  componentActivated.value = false;
  cancelPendingWork();
});

onBeforeUnmount(() => {
  // clean up
  componentActivated.value = false;
  cancelPendingWork();
  cancelWatch?.();
  itemResizeObserver.disconnect();
  containerResizeObserver.disconnect();
});
</script>

<style lang="scss">
.a-virtual-list {
  width: 100%;
  height: 100%;
  max-height: 100%;
  position: relative;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
  will-change: transform;

  &__inner {
    width: 100%;
    position: relative;
    overflow-anchor: none;
  }

  &__filler {
    width: 100%;
    position: relative;
  }
}

// keep in sync with the shared `.a-scrollbar-styled` recipe in
// styles/basic/scrollbar.scss
.a-virtual-list::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.a-virtual-list::-webkit-scrollbar-button {
  display: none;
}

.a-virtual-list::-webkit-scrollbar-thumb {
  border-radius: var(--a-radius-full, 999px);
  background: var(--scrollbar, var(--border));
  transition: background-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out);
}

.a-virtual-list::-webkit-scrollbar-thumb:hover {
  background: var(--primary-60);
}

.a-virtual-list::-webkit-scrollbar-track {
  background: transparent;
}

.a-virtual-list::-webkit-scrollbar-corner {
  background: transparent;
}

.a-virtual-list:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
}
</style>
