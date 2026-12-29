<script lang="ts">
  import { Switch } from '@any-design/anyui-svelte';

  let enabled = $state(true);
  let digest = $state(false);
</script>

<div class="demo-settings">
  <div class="demo-block">
    <div class="demo-block__label">Preferences</div>
    <div class="demo-row">
      <span>Notifications</span>
      <Switch aria-label="Notifications" bind:modelValue={enabled} />
    </div>
    <div class="demo-row">
      <span>Weekly digest</span>
      <Switch aria-label="Weekly digest" bind:modelValue={digest} />
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Managed by your team</div>
    <div class="demo-row">
      <span>Cloud backup</span>
      <Switch aria-label="Cloud backup" modelValue={true} disabled />
    </div>
    <div class="demo-row">
      <span>Usage reports</span>
      <Switch aria-label="Usage reports" modelValue={false} disabled />
    </div>
  </div>
</div>
