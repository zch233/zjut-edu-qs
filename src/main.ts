import { createApp } from 'vue';
import App from './App';
import 'virtual:svg-icons-register'; // Here the svg sprite map has been generated
import { router } from '@src/router';
import '@src/router/routerGuard';
import { store } from '@src/store';
import 'vant/lib/index.css';
import '@src/styles/global.less';
import '@src/styles/tailwind.css';
// 调试工具
import '@src/plugins/eruda';

export const app = createApp(App);

app.use(router).use(store).mount('#app');
