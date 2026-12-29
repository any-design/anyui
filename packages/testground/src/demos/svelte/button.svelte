<script lang="ts">
  import { Button } from '@any-design/anyui-svelte';
  let clicks = $state(0);
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Keyboard interaction</div>
    <div class="demo-row">
      <Button onClick={() => clicks++}>Count clicks</Button>
      <Button disabled onClick={() => clicks++}>Disabled counter</Button>
      <Button loading onClick={() => clicks++}>Loading counter</Button>
      <span>Clicks: {clicks}</span>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Types &amp; Sizes</div>
    <div class="demo-row">
      <Button size="small">Small</Button>
      <Button>Default</Button>
      <Button size="large">Large</Button>
      <Button type="primary">Primary</Button>
      <Button type="secondary">Secondary</Button>
      <Button type="gradient">Gradient</Button>
      <Button type="depth">Depth</Button>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Round &amp; States</div>
    <div class="demo-row">
      <Button type="primary" round>Round</Button>
      <Button type="primary" round anim>Anim</Button>
      <Button type="primary" round disabled>Disabled</Button>
      <Button type="primary" loading>Loading</Button>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Icons</div>
    <div class="demo-row">
      <Button type="primary" aria-label="Show alert" icon="eva:alert-circle-fill" />
      <Button type="primary" aria-label="Show details" icon="eva:alert-circle-fill" round />
      <Button type="primary" icon="eva:alert-circle-fill">Leading</Button>
      <Button type="primary" icon="eva:alert-circle-fill" iconPosition="trailing">Trailing</Button>
    </div>
  </div>
</div>
