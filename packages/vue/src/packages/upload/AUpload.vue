<template>
  <div
    ref="upload"
    :class="{
      'a-upload': true,
      'a-upload--clickable': clickable,
      'a-upload--disabled': disabled,
    }"
    :role="clickable ? 'button' : undefined"
    :tabindex="clickable && !disabled ? 0 : undefined"
    :aria-disabled="clickable && disabled ? 'true' : undefined"
    @click="handleUploadClick"
    @keydown="handleKeydown"
    @dragenter="handleDragEnter"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <slot v-if="dragging && !disabled && $slots.dragging" name="dragging"></slot>
    <slot v-else-if="status === 'uploading' && $slots.uploading" name="uploading"></slot>
    <slot v-else-if="status === 'error' && $slots.error" name="error"></slot>
    <slot v-else-if="status === 'success' && $slots.success" name="success"></slot>
    <slot v-else></slot>
    <input
      ref="fileInput"
      type="file"
      hidden
      :accept="accept"
      :disabled="disabled || !clickable"
      @click.stop
      @change="handleFileChanged"
    />
  </div>
</template>

<script lang="ts">
// This component itself doesn't trigger or handle any upload operation.
// It's just a template and supports exposing dropped files to its parent.
import type { PropType } from 'vue';
import { defineComponent } from 'vue';

import { activateOnKey } from '../../../../svelte/src/internal/a11y.js';

import type { UploadStatus } from './types';

export default defineComponent({
  name: 'AUpload',
  props: {
    // the upload status of the uploader, can be 'default', 'uploading', 'error', 'success'.
    status: {
      type: String as PropType<UploadStatus>,
      default: '',
    },
    accept: String,
    // if true, the uploader will be clickable
    clickable: {
      type: Boolean,
      default: true,
    },
    // if true, the uploader will be disabled, it won't respond to any click or drop behaviours.
    // it will be useful when you do not want to trigger another upload operation while the file is uploading.
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['upload'],
  data() {
    return { dragging: false };
  },
  watch: {
    disabled(value) {
      if (value) this.dragging = false;
    },
  },
  methods: {
    handleDragEnter(e: DragEvent) {
      if (!this.disabled) this.dragging = true;
      e.preventDefault();
    },
    handleDragOver(e: DragEvent) {
      e.preventDefault();
    },
    handleDragLeave(e: DragEvent) {
      const currentTarget = e.currentTarget as HTMLElement;
      if (currentTarget?.contains(e.relatedTarget as HTMLElement)) {
        return;
      }
      this.dragging = false;
    },
    handleDrop(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      this.dragging = false;
      const file = e.dataTransfer?.files?.[0];
      if (file && !this.disabled) this.$emit('upload', file);
    },
    handleUploadClick() {
      if (!this.clickable || this.disabled) {
        return;
      }
      (this.$refs.fileInput as HTMLElement | undefined)?.click();
    },
    handleKeydown(event: KeyboardEvent) {
      if (event.target !== event.currentTarget || !this.clickable || this.disabled) return;
      activateOnKey(event, () => this.handleUploadClick());
    },
    handleFileChanged(e: Event) {
      const input = e.currentTarget as HTMLInputElement;
      const file = input.files?.[0];
      input.value = '';
      if (file && this.clickable && !this.disabled) this.$emit('upload', file);
    },
  },
});
</script>

<style lang="scss">
.a-upload {
  width: 100%;
  height: 100%;
  border-radius: var(--a-radius-xl, 22px);
  filter: drop-shadow(0 2px 6px var(--shadow-8));
  border: 2px dashed var(--border);
  background: var(--a-surface-input, var(--bg-semi-light));
  background-image: var(--a-control-sheen, none);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  transition:
    border-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease),
    background-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease),
    transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease);
}

.a-upload--clickable {
  cursor: pointer;
}

.a-upload--clickable:not(.a-upload--disabled):hover {
  border-color: var(--primary-70, var(--border));
  background: var(--primary-4, var(--a-surface-input, var(--bg-semi-light)));
}

.a-upload--clickable:focus-visible {
  outline: none;
  border-color: var(--primary-80, var(--primary));
  box-shadow: var(--a-focus-ring, 0 0 0 3px var(--primary-18));
}

.a-upload--clickable:not(.a-upload--disabled):active {
  transform: scale(0.98);
}

.a-upload--disabled {
  cursor: not-allowed;
  opacity: var(--a-disabled-opacity, 0.45);
}
</style>
