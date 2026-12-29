<script lang="ts">
  import { Button, Form, FormItem, Input, Switch, Checkbox, CheckboxGroup, RadioGroup, RadioButtonGroup, Slider } from '@any-design/anyui-svelte';
  import type { FormRuleItem } from '@any-design/anyui-svelte';

  import { createPreferences, days, modes, preferenceRules, summarize } from '../../preferences';

  let preferencesRef = $state<{ clearFields: () => Promise<void> }>();
  const preferences = $state(createPreferences());
  const topics = ['Art', 'Travel'];
  let formRef = $state<{ validate?: () => Promise<boolean>; clearFields?: () => Promise<void> }>();

  const formData = $state({
    name: '',
    email: '',
  });

  const rules: Record<string, FormRuleItem[]> = {
    name: [{ required: true, message: 'Please input name' }],
    email: [{ required: true, message: 'Please input email', triggerType: 'blur' }],
  };

  let result = $state('');

  const submit = async () => {
    const valid = await formRef?.validate?.();
    result = valid ? 'Form is valid' : 'Form is invalid';
  };

  const clear = () => {
    formRef?.clearFields?.();
    result = '';
  };
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Form with Validation</div>
    <div class="demo-col">
      <Form bind:this={formRef} modelValue={formData} {rules} labelWidth={64}>
        <FormItem prop="name" label="Name">
          <Input name="name" autocomplete="name" bind:modelValue={formData.name} onSubmit={submit} />
        </FormItem>
        <FormItem prop="email" label="Email" for="svelte-example-email">
          <Input id="svelte-example-email" name="email" autocomplete="email" bind:modelValue={formData.email} />
        </FormItem>
        <FormItem>
          <div class="demo-row">
            <Button type="primary" onClick={submit}>Submit</Button>
            <Button onClick={clear}>Clear</Button>
          </div>
        </FormItem>
      </Form>
      {#if result}<span>{result}</span>{/if}
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Preferences</div>
    <Form bind:this={preferencesRef} modelValue={preferences} rules={preferenceRules} labelWidth={64}>
      <FormItem prop="enabled" label="Alerts">
        <Switch bind:modelValue={preferences.enabled} />
      </FormItem>
      <FormItem prop="terms" label="Terms">
        <Checkbox label="I agree" bind:modelValue={preferences.terms} />
      </FormItem>
      <FormItem prop="tags" label="Topics">
        <CheckboxGroup items={topics} bind:modelValue={preferences.tags} />
      </FormItem>
      <FormItem prop="day" label="Day">
        <RadioGroup items={days} bind:modelValue={preferences.day} />
      </FormItem>
      <FormItem prop="mode" label="Mode">
        <RadioButtonGroup items={modes} bind:modelValue={preferences.mode} />
      </FormItem>
      <FormItem prop="volume" label="Volume">
        <Slider min={10} bind:modelValue={preferences.volume} />
      </FormItem>
      <Button onClick={() => preferencesRef?.clearFields()}>Clear preferences</Button>
    </Form>
    <p aria-live="polite">{summarize(preferences)}</p>
  </div>
</div>
