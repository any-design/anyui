import type { App } from 'vue';
import ABadge from './ABadge.vue';
import type { SFCWithInstall } from '@/utils/types';

ABadge.install = (app: App) => {
  app.component('ABadge', ABadge);
};

export default ABadge as SFCWithInstall<typeof ABadge>;
