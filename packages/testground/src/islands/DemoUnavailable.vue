<template>
  <div class="tg-panel__missing" role="alert">
    <p>This preview could not load. Check your connection and reload the page.</p>
    <button class="tg-chip" type="button" @click="reload">Reload page</button>
  </div>
</template>

<script lang="ts" setup>
// The browser can cache a failed module import for the life of the document.
const reload = () => window.location.reload();
</script>
