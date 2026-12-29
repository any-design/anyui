<script setup lang="ts">
import { ref } from 'vue';
const count = ref(100);
</script>

<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Unread messages</div>
      <div class="demo-row">
        <ABadge :count="count"><AButton @click="count = Math.max(0, count - 1)">Read one</AButton></ABadge>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Standalone</div>
      <div class="demo-row">
        <ABadge :count="7" />
        <ABadge :count="0" show-zero />
        <ABadge dot label="Online" />
      </div>
    </div>
  </div>
</template>
