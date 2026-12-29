<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Basic</div>
      <div class="demo-row">
        <a-form ref="formRef" v-model="formData" :rules="rules">
          <a-form-item prop="text" label="Name">
            <a-input v-model="formData.text" name="name" autocomplete="name" @submit="submit" />
          </a-form-item>
          <a-form-item prop="email" label="Email" for="vue-example-email">
            <a-input v-model="formData.email" id="vue-example-email" name="email" autocomplete="email" />
          </a-form-item>
          <a-form-item>
            <div class="demo-row">
              <a-button type="primary" @click="submit">Submit</a-button>
              <a-button @click="formRef?.clearFields()">Clear</a-button>
            </div>
          </a-form-item>
        </a-form>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Inline</div>
      <div class="demo-row">
        <a-form ref="inlineFormRef" v-model="inlineFormData" layout="inline" :rules="inlineRules">
          <a-form-item prop="text1" label="First name">
            <a-input v-model="inlineFormData.text1"></a-input>
          </a-form-item>
          <a-form-item prop="text2" label="Last name">
            <a-input v-model="inlineFormData.text2"></a-input>
          </a-form-item>
          <a-form-item>
            <a-button type="primary" fill @click="clear">Clear</a-button>
          </a-form-item>
        </a-form>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Preferences</div>
      <a-form ref="preferencesRef" :model-value="preferences" :rules="preferenceRules" :label-width="64">
        <a-form-item prop="enabled" label="Alerts">
          <a-switch v-model="preferences.enabled" />
        </a-form-item>
        <a-form-item prop="terms" label="Terms">
          <a-checkbox v-model="preferences.terms" label="I agree" />
        </a-form-item>
        <a-form-item prop="tags" label="Topics">
          <a-checkbox-group v-model="preferences.tags" :items="topics" />
        </a-form-item>
        <a-form-item prop="day" label="Day">
          <a-radio-group v-model="preferences.day" :items="days" />
        </a-form-item>
        <a-form-item prop="mode" label="Mode">
          <a-radio-button-group v-model="preferences.mode" :items="modes" />
        </a-form-item>
        <a-form-item prop="volume" label="Volume">
          <a-slider v-model="preferences.volume" :min="10" />
        </a-form-item>
        <a-button @click="preferencesRef?.clearFields()">Clear preferences</a-button>
      </a-form>
      <p aria-live="polite">{{ summarize(preferences) }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { createPreferences, days, modes, preferenceRules, summarize } from '../../preferences';

import type { Form } from '@any-design/anyui-vue';

const preferencesRef = ref<InstanceType<typeof Form>>();
const preferences = ref(createPreferences());
const topics = ['Art', 'Travel'];

const formRef = ref<InstanceType<typeof Form>>();
const inlineFormRef = ref<InstanceType<typeof Form>>();

const formData = ref({
  text: '',
  email: '',
});

const inlineFormData = ref({
  text1: '',
  text2: '',
});

const rules = {
  email: [{ required: true, message: 'Please input email', triggerType: 'blur' as const }],
  text: [
    {
      required: true,
      message: 'Please input name',
    },
  ],
};

const inlineRules = {
  text1: [{ required: true, message: 'Please input first name' }],
  text2: [{ required: true, message: 'Please input last name' }],
};

const submit = () => {
  formRef.value?.validate();
};

const clear = () => {
  inlineFormRef.value?.clearFields();
};
</script>
