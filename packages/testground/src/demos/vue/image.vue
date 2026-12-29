<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Basic</div>
      <div class="demo-row">
        <a-image :src="imageSrc" alt="AnyUI" :width="180" :height="110" size="contain">
          <template #loading>Loading image</template>
          <template #error>Failed to load</template>
        </a-image>
        <a-image :src="iconSrc" :width="110" :height="110" size="contain" />
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Error fallback</div>
      <div class="demo-row">
        <a-image :src="retrySrc" :width="140" :height="80" size="contain">
          <template #error>Image unavailable</template>
        </a-image>
        <a-button @click="retrySrc = retrySrc ? '' : imageSrc">{{ retrySrc ? 'Clear image' : 'Load image' }}</a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const imageSrc = `${import.meta.env.BASE_URL}logo.png`;
const iconSrc = `${import.meta.env.BASE_URL}favicon.png`;
const retrySrc = ref('');
</script>
