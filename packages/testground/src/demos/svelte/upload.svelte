<script lang="ts">
  import { Button, Upload } from '@any-design/anyui-svelte';

  let status = $state('default');
  let lastFile = $state('');

  let count = $state(0);
  const onUpload = (file: File) => {
    lastFile = file.name;
    count++;
  };
</script>

<div>
  <div class="demo-block">
    <div class="demo-block__label">Status</div>
    <div class="demo-row">
      <Button round size="small" onClick={() => (status = 'default')}>Default</Button>
      <Button round size="small" onClick={() => (status = 'uploading')}>Uploading</Button>
      <Button round size="small" onClick={() => (status = 'error')}>Error</Button>
      <Button round size="small" onClick={() => (status = 'success')}>Success</Button>
    </div>
  </div>
  <div class="demo-block">
    <div class="demo-block__label">Upload Area</div>
    <div class="demo-col">
      <div style="width: 200px; height: 160px;">
        <Upload {status} {onUpload}>
          <span>Click or drop a file</span>
          {#snippet dragging()}
            <span>Drop it!</span>
          {/snippet}
          {#snippet uploading()}
            <span>Uploading...</span>
          {/snippet}
          {#snippet error()}
            <span>Upload failed</span>
          {/snippet}
          {#snippet success()}
            <span>Uploaded</span>
          {/snippet}
        </Upload>
      </div>
      <span aria-live="polite">Last file: {lastFile || 'none'} ({count})</span>
      <div style="width: 200px; height: 80px;">
        <Upload status="success" disabled {onUpload}>
          {#snippet success()}Uploaded{/snippet}
          {#snippet dragging()}Drop file{/snippet}
        </Upload>
      </div>
    </div>
  </div>
</div>
