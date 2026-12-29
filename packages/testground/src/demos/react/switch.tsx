import { useState } from 'react';
import { Switch } from '@any-design/anyui-react';

export default function SwitchDemo() {
  const [enabled, setEnabled] = useState(true);
  const [digest, setDigest] = useState(false);

  return (
    <div className="demo-settings">
      <div className="demo-block">
        <div className="demo-block__label">Preferences</div>
        <div className="demo-row">
          <span>Notifications</span>
          <Switch aria-label="Notifications" modelValue={enabled} onUpdateModelValue={setEnabled} />
        </div>
        <div className="demo-row">
          <span>Weekly digest</span>
          <Switch aria-label="Weekly digest" modelValue={digest} onUpdateModelValue={setDigest} />
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Managed by your team</div>
        <div className="demo-row">
          <span>Cloud backup</span>
          <Switch aria-label="Cloud backup" modelValue={true} disabled />
        </div>
        <div className="demo-row">
          <span>Usage reports</span>
          <Switch aria-label="Usage reports" modelValue={false} disabled />
        </div>
      </div>
    </div>
  );
}
