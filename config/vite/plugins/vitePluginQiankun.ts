import qiankun from 'vite-plugin-qiankun';
export const vitePluginQianKun = (mode: string) =>
    qiankun('bmo-questionnaire-mobile', {
        useDevMode: mode === 'development',
    });
