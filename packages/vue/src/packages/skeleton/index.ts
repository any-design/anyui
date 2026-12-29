import type { App } from 'vue';
import ASkeleton from './ASkeleton.vue';
import type { SFCWithInstall } from '@/utils/types';

ASkeleton.install = (app: App) => {
  app.component('ASkeleton', ASkeleton);
};

export default ASkeleton as SFCWithInstall<typeof ASkeleton>;
