import { useState } from 'react';
import { Button, Image } from '@any-design/anyui-react';

const IMAGE_SRC = `${import.meta.env.BASE_URL}logo.png`;
const ICON_SRC = `${import.meta.env.BASE_URL}favicon.png`;

export default function ImageDemo() {
  const [retrySrc, setRetrySrc] = useState('');
  return (
    <div>
      <div className="demo-block">
        <div className="demo-block__label">Basic</div>
        <div className="demo-row">
          <Image src={IMAGE_SRC} alt="AnyUI" width={180} height={110} size="contain" loading="Loading image" error="Failed to load" />
          <Image src={ICON_SRC} width={110} height={110} size="contain" />
        </div>
      </div>
      <div className="demo-block">
        <div className="demo-block__label">Error Fallback</div>
        <div className="demo-row">
          <Image src={retrySrc} width={140} height={80} size="contain" error="Image unavailable" />
          <Button onClick={() => setRetrySrc(retrySrc ? '' : IMAGE_SRC)}>{retrySrc ? 'Clear image' : 'Load image'}</Button>
        </div>
      </div>
    </div>
  );
}
