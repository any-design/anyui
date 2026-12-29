import { useState } from 'react';
import { Badge, Button } from '@any-design/anyui-react';

export default function BadgeDemo() {
  const [count, setCount] = useState(100);
  return (
    <div>
      <div className="demo-block">
        <div className="demo-block__label">Unread messages</div>
        <div className="demo-row">
          <Badge count={count}>
            <Button onClick={() => setCount(Math.max(0, count - 1))}>Read one</Button>
          </Badge>
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Standalone</div>
        <div className="demo-row">
          <Badge count={7} />
          <Badge count={0} showZero />
          <Badge dot label="Online" />
        </div>
      </div>
    </div>
  );
}
