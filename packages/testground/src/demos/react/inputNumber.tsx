import { useRef, useState } from 'react';
import { Button, Form, FormItem, InputNumber } from '@any-design/anyui-react';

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

export default function InputNumberDemo() {
  const [quantity, setQuantity] = useState<number | null>(0.2);
  const form = useRef<{ clearFields(): void }>(null);
  return (
    <div>
      <div className="demo-block demo-col demo-field">
        <label htmlFor="quantity-react">Quantity (0–2, step 0.1)</label>
        <Form ref={form} rules={rules} modelValue={{ quantity }}>
          <FormItem prop="quantity">
            <InputNumber
              id="quantity-react"
              modelValue={quantity}
              onUpdateModelValue={setQuantity}
              min={0}
              max={2}
              step={0.1}
            />
          </FormItem>
        </Form>
        <output>Quantity: {quantity ?? 'empty'}</output>
        <Button onClick={() => form.current?.clearFields()}>Clear quantity</Button>
      </div>
      <div className="demo-block demo-col demo-field">
        <span>Read-only and disabled</span>
        <InputNumber aria-label="Read-only quantity" modelValue={8} readonly />
        <InputNumber aria-label="Disabled quantity" modelValue={4} disabled />
      </div>
    </div>
  );
}
