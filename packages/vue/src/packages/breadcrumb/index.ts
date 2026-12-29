import type { App } from 'vue';
import ABreadcrumb from './ABreadcrumb.vue';
import type { SFCWithInstall } from '@/utils/types';

ABreadcrumb.install = (app: App) => {
  app.component('ABreadcrumb', ABreadcrumb);
};

export default ABreadcrumb as SFCWithInstall<typeof ABreadcrumb>;
