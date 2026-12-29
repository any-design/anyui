<script setup lang="ts">
import { ref } from 'vue';
import { cities, fetchCities } from '../../citySuggestions';
const city = ref('');
const form = ref<{ clearFields(): void }>();
const rules = {
  city: [
    {
      required: true,
      type: 'string' as const,
      triggerType: 'blur' as const,
      message: 'Enter a city',
    },
  ],
};
</script>
<template>
  <div>
    <div class="demo-block demo-col demo-field">
      <label for="city-vue">City</label>
      <a-form ref="form" :rules="rules" :model-value="{ city }">
        <a-form-item prop="city"
          ><a-autocomplete id="city-vue" v-model="city" :options="cities" placeholder="Type a city"
        /></a-form-item>
      </a-form>
      <output>City: {{ city || 'empty' }}</output>
      <a-button @click="form?.clearFields()">Clear city</a-button>
    </div>
    <div class="demo-block demo-col demo-field">
      <label for="search-vue">Search the city directory</label>
      <a-autocomplete
        id="search-vue"
        :fetch-suggestions="fetchCities"
        :min-length="1"
        placeholder="Enter at least one character"
      />
    </div>
  </div>
</template>
