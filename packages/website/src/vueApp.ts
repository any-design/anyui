import { addCollection } from '@iconify/vue';
import { registerIcons } from '../../testground/src/icons';

// Astro creates a Vue app per island. Iconify shares its registry across them.
export default function setup() {
  registerIcons(addCollection);
}
