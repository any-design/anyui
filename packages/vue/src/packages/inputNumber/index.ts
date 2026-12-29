import type { App } from 'vue';
import AInputNumber from './AInputNumber.vue';
import type { SFCWithInstall } from '@/utils/types';

AInputNumber.install = (app: App) => {
  app.component('AInputNumber', AInputNumber);
};

export default AInputNumber as SFCWithInstall<typeof AInputNumber>;
