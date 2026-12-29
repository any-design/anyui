import { createPreferences, days, modes, preferenceRules, summarize } from '../../preferences';
import { useRef, useState } from 'react';
import { Button, Form, FormItem, Input, Switch, Checkbox, CheckboxGroup, RadioGroup, RadioButtonGroup, Slider } from '@any-design/anyui-react';

const rules = {
  text: [{ required: true, message: 'Please input name' }],
  email: [{ required: true, message: 'Please input email', triggerType: 'blur' as const }],
};

const inlineRules = {
  text1: [{ required: true, message: 'Please input text' }],
  text2: [{ required: true, message: 'Please input text' }],
};

export default function FormDemo() {
  const preferencesRef = useRef<{ clearFields: () => Promise<void> }>(null);
  const [preferences, setPreferences] = useState(createPreferences);
  const topics = ['Art', 'Travel'];
  const formRef = useRef<any>(null);
  const inlineFormRef = useRef<any>(null);
  const [formData, setFormData] = useState({ text: '', email: '' });
  const [inlineFormData, setInlineFormData] = useState({ text1: '', text2: '' });
  return (
    <div>
      <div className="demo-block">
        <div className="demo-block__label">Basic Form</div>
        <Form ref={formRef} modelValue={formData} rules={rules}>
          <FormItem prop="text" label="Name">
            <Input
              name="name"
              autoComplete="name"
              onSubmit={() => formRef.current?.validate()}
              modelValue={formData.text}
              onUpdateModelValue={(text: string) => setFormData(current => ({ ...current, text }))}
            />
          </FormItem>
          <FormItem prop="email" label="Email" htmlFor="react-example-email">
            <Input id="react-example-email" name="email" autoComplete="email" modelValue={formData.email}
              onUpdateModelValue={(email: string) => setFormData(current => ({ ...current, email }))} />
          </FormItem>
          <FormItem>
            <div className="demo-row">
              <Button type="primary" onClick={() => formRef.current?.validate()}>Submit</Button>
              <Button onClick={() => formRef.current?.clearFields()}>Clear</Button>
            </div>
          </FormItem>
        </Form>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Inline Form</div>
        <Form ref={inlineFormRef} modelValue={inlineFormData} rules={inlineRules} layout="inline">
          <FormItem prop="text1" label="First name">
            <Input
              modelValue={inlineFormData.text1}
              onUpdateModelValue={(text1: string) => setInlineFormData((current) => ({ ...current, text1 }))}
            />
          </FormItem>
          <FormItem prop="text2" label="Last name">
            <Input
              modelValue={inlineFormData.text2}
              onUpdateModelValue={(text2: string) => setInlineFormData((current) => ({ ...current, text2 }))}
            />
          </FormItem>
          <FormItem>
            <Button
              type="primary"
              fill
              onClick={() => {
                inlineFormRef.current?.clearFields();
              }}
            >
              Clear
            </Button>
          </FormItem>
        </Form>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Preferences</div>
        <Form ref={preferencesRef} modelValue={preferences} rules={preferenceRules} labelWidth={64}>
          <FormItem prop="enabled" label="Alerts">
            <Switch modelValue={preferences.enabled}
              onUpdateModelValue={(enabled: typeof preferences.enabled) => setPreferences((data) => ({ ...data, enabled }))} />
          </FormItem>
          <FormItem prop="terms" label="Terms">
            <Checkbox label="I agree" modelValue={preferences.terms}
              onUpdateModelValue={(terms: typeof preferences.terms) => setPreferences((data) => ({ ...data, terms }))} />
          </FormItem>
          <FormItem prop="tags" label="Topics">
            <CheckboxGroup items={topics} modelValue={preferences.tags}
              onUpdateModelValue={(tags: typeof preferences.tags) => setPreferences((data) => ({ ...data, tags }))} />
          </FormItem>
          <FormItem prop="day" label="Day">
            <RadioGroup items={days} modelValue={preferences.day}
              onUpdateModelValue={(day: typeof preferences.day) => setPreferences((data) => ({ ...data, day }))} />
          </FormItem>
          <FormItem prop="mode" label="Mode">
            <RadioButtonGroup items={modes} modelValue={preferences.mode}
              onUpdateModelValue={(mode: typeof preferences.mode) => setPreferences((data) => ({ ...data, mode }))} />
          </FormItem>
          <FormItem prop="volume" label="Volume">
            <Slider min={10} modelValue={preferences.volume}
              onUpdateModelValue={(volume: typeof preferences.volume) => setPreferences((data) => ({ ...data, volume }))} />
          </FormItem>
          <Button onClick={() => preferencesRef.current?.clearFields()}>Clear preferences</Button>
        </Form>
        <p aria-live="polite">{summarize(preferences)}</p>
      </div>
    </div>
  );
}
