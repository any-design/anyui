<script setup lang="ts">
import { ref } from 'vue';
const quantity = ref<number | null>(0.2);
const form = ref<{ clearFields(): void }>();
const rules = {
  quantity: [
    {
      required: true,
      type: 'number' as const,
      triggerType: 'change' as const,
      message: 'Enter a quantity',
    },
  ],
};
</script>
<template>
  <div>
    <div class="demo-block demo-col demo-field">
      <label for="quantity-vue">Quantity (0–2, step 0.1)</label>
      <a-form ref="form" :rules="rules" :model-value="{ quantity }">
        <a-form-item prop="quantity"
          ><a-input-number id="quantity-vue" v-model="quantity" :min="0" :max="2" :step="0.1"
        /></a-form-item>
      </a-form>
      <output>Quantity: {{ quantity ?? 'empty' }}</output>
      <a-button @click="form?.clearFields()">Clear quantity</a-button>
    </div>
    <div class="demo-block demo-col demo-field">
      <span>Read-only and disabled</span>
      <a-input-number aria-label="Read-only quantity" :model-value="8" readonly />
      <a-input-number aria-label="Disabled quantity" :model-value="4" disabled />
    </div>
  </div>
</template>
