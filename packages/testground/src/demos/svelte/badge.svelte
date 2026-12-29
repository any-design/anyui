<script lang="ts">
  import { Badge, Button } from '@any-design/anyui-svelte';
  let count = $state(100);
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Unread messages</div>
    <div class="demo-row">
      <Badge {count}><Button onClick={() => count = Math.max(0, count - 1)}>Read one</Button></Badge>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Standalone</div>
    <div class="demo-row">
      <Badge count={7} />
      <Badge count={0} showZero />
      <Badge dot label="Online" />
    </div>
  </div>
</div>
