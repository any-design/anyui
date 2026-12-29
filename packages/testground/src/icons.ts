import type { IconifyJSON } from '@iconify/vue';

declare const __ANYUI_DEMO_ICONS__: IconifyJSON[];

const icons = __ANYUI_DEMO_ICONS__;
const registered = new Set<(collection: IconifyJSON) => unknown>();

export function registerIcons(addCollection: (collection: IconifyJSON) => unknown) {
  if (registered.has(addCollection)) return;
  for (const collection of icons) addCollection(collection);
  registered.add(addCollection);
}
