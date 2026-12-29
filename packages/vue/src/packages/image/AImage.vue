<template>
  <div :id="imageId" ref="containerRef" class="a-image" :data-src="src" :style="containerStyles">
    <div v-if="loaded" class="a-image__pic" :style="picStyles" :role="alt ? 'img' : undefined" :aria-label="alt || undefined"></div>
    <div v-else-if="src && loaded === undefined" class="a-image__loading">
      <slot name="loading"></slot>
    </div>
    <div v-else class="a-image__error">
      <slot name="error"></slot>
    </div>
  </div>
</template>

<script lang="ts">
import type { CSSProperties } from 'vue';
import { computed, defineComponent, ref, useId, watch } from 'vue';

import { imageBackground, observeImage } from '../../../../svelte/src/internal/image.js';
import { formatStyleSize } from '../../utils';

export default defineComponent({
  name: 'AImage',
  props: {
    alt: String,
    // image source url
    src: {
      type: String,
    },
    // the width of the image, can be a percentage or a number
    width: {
      type: [String, Number],
      default: '100%',
    },
    // the height of the image, can be a percentage or a number
    height: {
      type: [String, Number],
      default: '100%',
    },
    // the size style string, same as background-size
    size: {
      type: String,
      default: 'cover',
    },
    // the position style string, same as background-position
    position: {
      type: String,
      default: 'center',
    },
    // the repeat mode, same as background-repeat
    repeat: {
      type: String,
      default: 'no-repeat',
    },
    threshold: {
      type: Number,
      default: 0.2,
    },
  },
  setup(props) {
    const imageId = `a-image__${useId()}`;
    const containerRef = ref<HTMLElement>();
    const loaded = ref<boolean>();
    const containerStyles = computed<CSSProperties>(() => ({
      width: formatStyleSize(props.width),
      height: formatStyleSize(props.height),
    }));
    const picStyles = computed<CSSProperties>(() => ({
      backgroundPosition: props.position,
      backgroundSize: props.size,
      backgroundRepeat: props.repeat,
      backgroundImage: props.src ? imageBackground(props.src) : undefined,
    }));

    watch([containerRef, () => props.src, () => props.threshold], ([container, src, threshold], _, cleanup) => {
      loaded.value = undefined;
      const stop = observeImage(container, src, threshold, (value) => { loaded.value = value; });
      if (stop) cleanup(stop);
    });

    return { imageId, containerStyles, picStyles, containerRef, loaded };
  },
});
</script>

<style lang="scss">
.a-image {
  position: relative;
  max-width: 100%;
  &__loading, &__error {
    display: grid;
    place-items: center;
    height: 100%;
    border-radius: var(--a-radius-sm, 10px);
    background: var(--bg-semi-light);
    color: var(--text-secondary, var(--text));
  }
  &__pic {
    width: 100%;
    height: 100%;
  }
}
</style>
