<script lang="ts">
  import { Button, Form, FormItem, InputNumber } from '@any-design/anyui-svelte';
  let quantity = $state<number | null>(0.2);
  let form = $state<{ clearFields(): void }>();
  const rules = { quantity: [{ required: true, type: 'number' as const, triggerType: 'change' as const, message: 'Enter a quantity' }] };
</script>
<div>
  <div class="demo-block demo-col demo-field">
    <label for="quantity-svelte">Quantity (0–2, step 0.1)</label>
    <Form bind:this={form} {rules} modelValue={{ quantity }}>
      <FormItem prop="quantity"><InputNumber id="quantity-svelte" bind:modelValue={quantity} min={0} max={2} step={0.1} /></FormItem>
    </Form>
    <output>Quantity: {quantity ?? 'empty'}</output>
    <Button onClick={() => form?.clearFields()}>Clear quantity</Button>
  </div>
  <div class="demo-block demo-col demo-field">
    <span>Read-only and disabled</span>
    <InputNumber aria-label="Read-only quantity" modelValue={8} readonly />
    <InputNumber aria-label="Disabled quantity" modelValue={4} disabled />
  </div>
</div>
