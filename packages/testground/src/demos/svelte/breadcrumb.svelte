<script lang="ts">
  import { Breadcrumb } from '@any-design/anyui-svelte';
  const items = [{ label: 'Components', href: '#button' }, { label: 'Navigation', href: '#tabs' }, { label: 'Breadcrumb' }];
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Navigation trail</div>
    <div class="demo-row">
      <Breadcrumb {items} />
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Single page</div>
    <div class="demo-row">
      <Breadcrumb items={[{ label: 'Overview' }]} />
    </div>
  </div>
</div>
