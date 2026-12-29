<script lang="ts">
  import { Button, Image } from '@any-design/anyui-svelte';

  const imageSrc = `${import.meta.env.BASE_URL}logo.png`;
  const iconSrc = `${import.meta.env.BASE_URL}favicon.png`;
  let retrySrc = $state('');
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Basic</div>
    <div class="demo-row">
      <Image src={imageSrc} alt="AnyUI" width={180} height={110} size="contain" loading="Loading image" error="Failed to load" />
      <Image src={iconSrc} width={110} height={110} size="contain" />
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">States</div>
    <div class="demo-row">
      <Image src={retrySrc} width={140} height={80} size="contain" error="Image unavailable" />
      <Button onClick={() => (retrySrc = retrySrc ? '' : imageSrc)}>{retrySrc ? 'Clear image' : 'Load image'}</Button>
    </div>
  </div>
</div>
