import { useState } from 'react';
import { RadioButton, RadioButtonGroup } from '@any-design/anyui-react';

const items = [
  { label: 'Button 1', value: 1 },
  { label: 'Button 2', value: 2 },
  { label: 'Button 3', value: 3 },
];

export default function RadioButtonGroupDemo() {
  const [plan, setPlan] = useState<number>();
  const [selected, setSelected] = useState<string | number>(1);
  return (
    <div>
      <div className="demo-block">
        <div className="demo-block__label">Default</div>
        <div className="demo-col">
          <RadioButtonGroup items={items} modelValue={selected} onUpdateModelValue={setSelected} />
          <span>Selected: {selected}</span>
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Round</div>
        <div className="demo-row">
          <RadioButtonGroup items={items} round />
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Sizes</div>
        <div className="demo-row">
          <RadioButtonGroup items={items} size="small" />
          <RadioButtonGroup items={items} />
          <RadioButtonGroup items={items} size="large" />
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Standalone</div>
        <div className="demo-row" role="radiogroup" aria-label="Plan">
          <RadioButton label="Personal" value={0} selected={plan} onClick={() => setPlan(0)} />
          <RadioButton label="Team" value={1} selected={plan} disabled onClick={() => setPlan(1)} />
        </div>
      </div>
    </div>
  );
}
