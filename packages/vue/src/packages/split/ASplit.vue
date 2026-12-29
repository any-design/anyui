<template>
  <div class="a-split" :style="splitStyle"></div>
</template>

<script lang="ts">
import type { CSSProperties} from 'vue';
import { defineComponent, computed } from 'vue';

import { formatStyleSize } from '../../utils';

export default defineComponent({
  name: 'ASplit',
  props: {
    // the height of the split, can be a percentage or a number
    height: {
      type: [String, Number],
      default: 2,
    },
    // the color of the split line
    color: {
      type: String,
      default: 'var(--line)',
    },
    // the top and bottom margin of the split line, can be a percentage or a number
    margin: {
      type: [String, Number],
      default: 12,
    },
    // if true, the split line will have a rounded border
    round: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const splitStyle = computed<CSSProperties>(() => {
      const margin = formatStyleSize(props.margin);

      const style = {
        height: formatStyleSize(props.height),
        'background-color': props.color,
        'margin-top': margin,
        'margin-bottom': margin,
      };

      if (props.round) {
        // half the thickness, for any CSS length (matches React and Svelte)
        Object.assign(style, {
          'border-radius': `calc(${style.height} / 2)`,
        });
      }

      return style;
    });

    return {
      splitStyle,
    };
  },
});
</script>

<style lang="scss">
.a-split {
  width: 100%;
}
</style>
