import { Skeleton } from '@any-design/anyui-react';

export default function SkeletonDemo() {
  return (
    <div>
      <div className="demo-block">
        <div className="demo-block__label">Profile placeholder</div>
        <div className="demo-row">
          <div className="demo-col" style={{ width: 'min(16rem, 100%)' }}>
            <Skeleton shape="circle" />
            <Skeleton style={{ width: '55%' }} />
            <Skeleton />
          </div>
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Static block</div>
        <div className="demo-row">
          <Skeleton shape="block" animated={false} />
        </div>
      </div>
    </div>
  );
}
