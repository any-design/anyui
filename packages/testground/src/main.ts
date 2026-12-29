import { createApp } from 'vue';
import AnyUI from '@any-design/anyui-vue';

import { addCollection } from '@iconify/vue';
import '@fontsource-variable/quicksand';

import App from './App.vue';
import { registerIcons } from './icons';
import './styles/theme.scss';
import './styles/shell.scss';

registerIcons(addCollection);
createApp(App).use(AnyUI).mount('#app');
