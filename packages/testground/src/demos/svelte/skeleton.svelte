<script lang="ts">
  import { Skeleton } from '@any-design/anyui-svelte';
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Profile placeholder</div>
    <div class="demo-row">
      <div class="demo-col" style="width: min(16rem, 100%)">
        <Skeleton shape="circle" /><Skeleton style="width: 55%" /><Skeleton />
      </div>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Static block</div>
    <div class="demo-row">
      <Skeleton shape="block" animated={false} />
    </div>
  </div>
</div>
