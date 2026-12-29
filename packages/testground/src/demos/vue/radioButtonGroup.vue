<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Default &amp; Round</div>
      <div class="demo-row">
        <a-radio-button-group :items="items"></a-radio-button-group>
        <a-radio-button-group :items="items" round></a-radio-button-group>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Sizes</div>
      <div class="demo-row">
        <a-radio-button-group :items="items" size="small"></a-radio-button-group>
        <a-radio-button-group :items="items"></a-radio-button-group>
        <a-radio-button-group :items="items" size="large"></a-radio-button-group>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Standalone</div>
      <div class="demo-row" role="radiogroup" aria-label="Plan">
        <a-radio-button label="Personal" :value="0" :selected="plan === 0" @click="plan = $event.value" />
        <a-radio-button label="Team" :value="1" :selected="plan === 1" disabled @click="plan = $event.value" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const plan = ref<number>();
const items = [
  {
    label: 'Button 1',
    value: 1,
  },
  {
    label: 'Button 2',
    value: 2,
  },
  {
    label: 'Button 3',
    value: 3,
  },
];
</script>
