<script setup lang="ts">
import type { BreadcrumbItem } from './types';

withDefaults(defineProps<{ items?: readonly BreadcrumbItem[]; label?: string }>(), {
  items: () => [],
  label: 'Breadcrumb',
});
</script>

<template>
  <nav v-if="items.length" class="a-breadcrumb" :aria-label="label">
    <ol role="list">
      <li v-for="(item, index) in items" :key="index">
        <component
          :is="item.href ? 'a' : 'span'"
          :href="item.href || undefined"
          :aria-current="index === items.length - 1 ? 'page' : undefined"
        >{{ item.label }}</component>
      </li>
    </ol>
  </nav>
</template>

<style lang="scss">
.a-breadcrumb {
  font-size: 0.875rem;
  line-height: 1.4;
  color: var(--text-secondary);

  ol {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.125rem;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  li {
    display: inline-flex;
    align-items: center;
    max-inline-size: 100%;
    min-inline-size: 0;
    gap: 0.125rem;
    overflow-wrap: anywhere;
  }

  // soft rounded chevron instead of a hard slash
  li + li::before {
    content: '';
    flex: none;
    box-sizing: border-box;
    width: 0.4375rem;
    height: 0.4375rem;
    margin-inline: 0.25rem 0.375rem;
    border: solid var(--text-placeholder, currentColor);
    border-width: 1.5px 1.5px 0 0;
    border-start-end-radius: 2px;
    transform: scaleX(var(--a-inline-sign, 1)) rotate(45deg);
    opacity: 0.7;
  }

  li > :is(a, span) {
    display: inline-block;
    padding: 0.25rem 0.625rem;
    border-radius: var(--a-radius-full, 999px);
    color: inherit;
    text-decoration: none;
    transition:
      background-color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out),
      color var(--anim-duration-quick, 120ms) var(--a-ease-soft, ease-out),
      transform var(--anim-duration-quick, 120ms) var(--a-ease-spring, ease-out);
  }

  a:hover {
    background: var(--primary-8, var(--a-item-hover-bg, var(--bg-hover)));
    color: var(--a-primary-text, var(--primary));
  }

  a:active {
    transform: scale(0.96);
  }

  a:focus-visible {
    outline: none;
    box-shadow: var(--a-focus-ring, 0 0 0 3px var(--primary-18));
    color: var(--a-primary-text, var(--primary));
  }

  [aria-current='page'] {
    color: var(--text);
    font-weight: 600;
  }
}
</style>
