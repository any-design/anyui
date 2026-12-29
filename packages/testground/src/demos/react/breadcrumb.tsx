import { Breadcrumb } from '@any-design/anyui-react';

const items = [
  { label: 'Components', href: '#button' },
  { label: 'Navigation', href: '#tabs' },
  { label: 'Breadcrumb' },
];

export default function BreadcrumbDemo() {
  return (
    <div>
      <div className="demo-block">
        <div className="demo-block__label">Navigation trail</div>
        <div className="demo-row">
          <Breadcrumb items={items} />
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Single page</div>
        <div className="demo-row">
          <Breadcrumb items={[{ label: 'Overview' }]} />
        </div>
      </div>
    </div>
  );
}
