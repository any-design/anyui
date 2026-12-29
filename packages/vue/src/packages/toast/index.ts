import { loadIcons } from '@iconify/vue';
import type { App } from 'vue';

import type { SFCWithInstall } from '@/utils/types';
import AToast from './AToast.vue';
import { ToastIcon } from './constants';
import { popupToast } from './helper';
import type { ToastOptions, ToastType } from './types';

export type AToastTypedOptions = string | Omit<ToastOptions, 'type'>;

const toast = (options: ToastOptions) => {
  popupToast(options);
};

const toastFnFactory = (type: ToastType) => {
  return (options: AToastTypedOptions) => {
    if (typeof options === 'string') {
      toast({
        type,
        content: options,
      });
      return;
    }
    toast({
      type,
      ...options,
    });
  };
};

toast.success = toastFnFactory('success');
toast.error = toastFnFactory('error');
toast.warning = toastFnFactory('warning');
toast.info = toastFnFactory('info');

export { toast };

export * from './types';

AToast.install = (app: App) => {
  app.component('AToast', AToast);
  app.config.globalProperties.$toast = toast;
  if (typeof window === 'undefined') return;
  loadIcons(Object.values(ToastIcon).filter(Boolean));
};

export default AToast as SFCWithInstall<typeof AToast>;
