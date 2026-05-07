import { configPluginVue } from './pluginVue';
import { configPluginVueJsx } from './pluginVueJsx';
import type { ConfigEnv } from 'vite';
import { configPluginLegacy } from './vitePluginLegacy';
import { configPluginVisualizer } from './rollupPluginVisualizer';
import { configPluginCompression } from './vitePluginCompression';
import { configPluginCertificate } from './vitePluginMkcert';
import { configPluginUnpluginImport } from './unpluginAutoImport';
import { configSvgIconsPlugin } from './vitePluginSvgIcons';

export const createVitePlugins = ({ mode, command }: ConfigEnv, viteEnv: ViteEnv) => {
    const isBuild = command === 'build';
    const { VITE_LEGACY, VITE_LISTEN_HTTPS, VITE_UNPLUGINS_IMPORTS } = viteEnv;
    const lifecycle = process.env.npm_lifecycle_event;
    // https://github.com/vitejs/awesome-vite#plugins
    // vite-plugin-pages // 自动根据目录生成路由
    const plugins = [configPluginVue(viteEnv), configPluginVueJsx(), configSvgIconsPlugin(isBuild)];

    if (VITE_UNPLUGINS_IMPORTS) plugins.push(configPluginUnpluginImport(viteEnv));

    if (VITE_LISTEN_HTTPS) plugins.push(configPluginCertificate());

    if (VITE_LEGACY) plugins.push(configPluginLegacy());

    if (lifecycle === 'report') {
        plugins.push(configPluginVisualizer());
    }

    if (isBuild) {
        plugins.push(configPluginCompression(viteEnv));
    }
    return plugins;
};
