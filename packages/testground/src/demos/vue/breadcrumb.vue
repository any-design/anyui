<script setup lang="ts">
const items = [{ label: 'Components', href: '#button' }, { label: 'Navigation', href: '#tabs' }, { label: 'Breadcrumb' }];
</script>

<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Navigation trail</div>
      <div class="demo-row">
        <ABreadcrumb :items="items" />
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Single page</div>
      <div class="demo-row">
        <ABreadcrumb :items="[{ label: 'Overview' }]" />
      </div>
    </div>
  </div>
</template>
