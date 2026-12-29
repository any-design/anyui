<template>
  <div class="demo-settings">
    <div class="demo-block">
      <div class="demo-block__label">Preferences</div>
      <div class="demo-row">
        <span>Notifications</span>
        <a-switch aria-label="Notifications" v-model="enabled" />
      </div>
      <div class="demo-row">
        <span>Weekly digest</span>
        <a-switch aria-label="Weekly digest" v-model="digest" />
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Managed by your team</div>
      <div class="demo-row">
        <span>Cloud backup</span>
        <a-switch aria-label="Cloud backup" :model-value="true" disabled />
      </div>
      <div class="demo-row">
        <span>Usage reports</span>
        <a-switch aria-label="Usage reports" :model-value="false" disabled />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

const enabled = ref(true);
const digest = ref(false);
</script>
