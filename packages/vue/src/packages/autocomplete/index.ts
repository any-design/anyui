import type { App } from 'vue';
import AAutocomplete from './AAutocomplete.vue';
import type { SFCWithInstall } from '@/utils/types';

AAutocomplete.install = (app: App) => {
  app.component('AAutocomplete', AAutocomplete);
};

export default AAutocomplete as SFCWithInstall<typeof AAutocomplete>;
