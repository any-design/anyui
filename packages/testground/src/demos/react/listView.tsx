import { useState } from 'react';
import { Button, ListView, ListViewItem } from '@any-design/anyui-react';

export default function ListViewDemo() {
  const [lastClicked, setLastClicked] = useState('');
  const rows = (
    <>
      <ListViewItem label="Avatar" onClick={() => setLastClicked('Avatar')}>
        <Button type="primary" size="small" onClick={() => setLastClicked('View')}>
          View
        </Button>
      </ListViewItem>
      <ListViewItem label="Nickname">
        <span>AnyUI</span>
      </ListViewItem>
      <ListViewItem label="Email">
        <span>anyui@pwp.sh</span>
      </ListViewItem>
    </>
  );

  return (
    <div>
      <div className="demo-block">
        <div className="demo-block__label">Borderless (default)</div>
        <ListView itemHeight="54px">{rows}</ListView>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Bordered</div>
        <ListView itemHeight="54px" type="bordered">
          {rows}
        </ListView>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Deep</div>
        <ListView itemHeight="64px" type="deep">
          {rows}
        </ListView>
      </div>
      <span>Last clicked: {lastClicked || 'none'}</span>
    </div>
  );
}
