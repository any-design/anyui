<template>
  <div>
    <div class="demo-block">
      <div class="demo-block__label">Status</div>
      <div class="demo-row">
        <a-button round size="small" @click="uploadStatus = 'default'">Default</a-button>
        <a-button round size="small" @click="uploadStatus = 'uploading'">Uploading</a-button>
        <a-button round size="small" @click="uploadStatus = 'error'">Error</a-button>
        <a-button round size="small" @click="uploadStatus = 'success'">Success</a-button>
      </div>
    </div>
    <div class="demo-block">
      <div class="demo-block__label">Upload Area</div>
      <div style="width: 200px; height: 160px">
        <a-upload :status="uploadStatus" @upload="onUpload">
          <span>Click or drop a file</span>
          <template #dragging>
            <span>Dragging</span>
          </template>
          <template #uploading>
            <span>Uploading</span>
          </template>
          <template #error>
            <span>Error</span>
          </template>
          <template #success>
            <span>Success</span>
          </template>
        </a-upload>
      </div>
      <p aria-live="polite">Last file: {{ fileName || 'none' }} ({{ count }})</p>
      <div style="width: 200px; height: 80px">
        <a-upload status="success" disabled @upload="onUpload">
          <template #success>Uploaded</template>
          <template #dragging>Drop file</template>
        </a-upload>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import type { UploadStatus } from '@/packages/upload/types';

const uploadStatus = ref<UploadStatus>('default');
const fileName = ref('');
const count = ref(0);
function onUpload(file: File) {
  fileName.value = file.name;
  count.value++;
}
</script>
