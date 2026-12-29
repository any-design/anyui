<template>
  <div class="a-chat">
    <AVirtualList
      ref="virtualListRef"
      :aria-label="String($attrs['aria-label'] || 'Chat messages')"
      :estimated-item-height="88"
      :items="transformedMessages"
      :enable-deep-watch="enableDeepWatch"
    >
      <template #default="scope">
        <div
          :class="{
            'a-chat__message': true,
            'a-chat__message--self': scope.item.role === 'self',
            'a-chat__message--target': scope.item.role === 'target',
          }"
        >
          <div class="a-chat__content">
            <pre>{{ scope.item.content }}</pre>
          </div>
        </div>
      </template>
    </AVirtualList>
  </div>
</template>

<script lang="ts" setup>
import type { PropType } from 'vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { followChat } from '../../../../svelte/src/internal/chat.js';
import AVirtualList from '../virtualList/AVirtualList.vue';

import type { AChatMessage } from './types';

const props = defineProps({
  // the messages which match the AChatMessage ({ id: string | number; content: string; role: AChatMessageRole; }) type.
  messages: {
    type: Array as PropType<AChatMessage[]>,
    default: () => [],
  },
  // if true, the component will watch the changes of messages deeply.
  enableDeepWatch: {
    type: Boolean,
    default: false,
  },
});

const transformedMessages = computed(() =>
  props.messages.map((message) => ({ ...message, id: String(message.id) })),
);
const virtualListRef = ref<{ getContainer(): HTMLElement | undefined }>();
let transcript: ReturnType<typeof followChat> | undefined;
onMounted(() => {
  const viewport = virtualListRef.value?.getContainer();
  if (viewport) transcript = followChat(viewport);
});
onBeforeUnmount(() => transcript?.destroy());
watch(
  [() => props.messages.length, () => props.messages.at(-1)?.id],
  () => transcript?.latest(),
  { flush: 'post' },
);
</script>

<style lang="scss">
.a-chat {
  width: 100%;
  height: 100%;
  position: relative;

  .a-virtual-list {
    padding: 0 12px;
    overflow-y: auto;

    .a-virtual-list__item:last-child {
      .a-chat__message {
        padding-bottom: 12px;
      }
    }
  }

  &__message {
    width: 100%;
    display: flex;
    align-items: center;
    position: relative;
    padding-bottom: 24px;

    .a-chat__content {
      max-width: 84%;
      padding: 14px 20px;
      box-sizing: border-box;
      position: relative;
      border-radius: var(--a-radius, 14px);
      box-shadow: var(--a-shadow-xs, 2px 2px 8px var(--shadow-6));
      font-size: var(--a-font-size, 14px);

      pre {
        width: max-content;
        max-width: 100%;
        white-space: pre-wrap;
        word-break: break-word;
        margin: 0;
        padding: 0;
        // <pre> keeps line breaks; messages still read in the body font
        font: inherit;
        line-height: 24px;
      }
    }
  }

  &__message--target {
    justify-content: flex-start;

    .a-chat__content {
      background-color: var(--a-primary-fill, var(--primary));
      box-shadow:
        0 6px 18px -6px color-mix(in srgb, var(--primary) 45%, transparent),
        var(--a-shadow-xs, 2px 2px 8px var(--shadow-6));

      pre {
        color: var(--text-btn);
      }
    }
  }

  &__message--self {
    justify-content: flex-end;

    .a-chat__content {
      background-color: var(--bg-light);

      pre {
        color: var(--text);
      }
    }
  }
}
</style>
