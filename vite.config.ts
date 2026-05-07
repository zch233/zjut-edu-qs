import { type UserConfig, type ConfigEnv, loadEnv } from 'vite';
import path from 'path';
import { wrapperEnv } from './config/utils';
import { createVitePlugins } from './config/vite/plugins';

const resolve = (dir: string) => path.resolve(__dirname, dir);

// https://vitejs.dev/config/
export default (configEnv: ConfigEnv): UserConfig => {
    const viteEnv = wrapperEnv(loadEnv(configEnv.mode, resolve('./env')));
    const { VITE_PORT, VITE_PUBLIC_PATH, VITE_DROP_CONSOLE, VITE_DROP_DEBUG, VITE_LISTEN_HTTPS } = viteEnv;
    return {
        base: VITE_PUBLIC_PATH,
        envDir: resolve('./env'),
        root: process.cwd(),
        plugins: createVitePlugins(configEnv, viteEnv),
        resolve: {
            alias: {
                '@src': resolve('./src'),
            },
        },
        esbuild: {
            pure: [VITE_DROP_CONSOLE && 'console.log', VITE_DROP_DEBUG && 'debugger'].filter(Boolean) as string[],
            exclude: ['node_modules/gupo-icons-vue3/*'],
        },
        build: {
            target: 'es2015',
            cssTarget: 'chrome80',
            // 关掉 brotliSize 可略微减少打包时间
            // brotliSize: false,
            chunkSizeWarningLimit: 4000,
            rollupOptions: {
                // 确保外部化处理那些你不想打包进库的依赖 https://rollupjs.org/guide/en/#big-list-of-options
                external: [],
                // 静态资源分类打包
                output: {
                    compact: true,
                    manualChunks: {},
                    chunkFileNames: 'js/[name]-[hash].js',
                    entryFileNames: 'js/[name]-[hash].js',
                    assetFileNames: '[ext]/[name]-[hash].[ext]',
                },
            },
        },
        css: {
            preprocessorOptions: {
                less: {
                    javascriptEnabled: true,
                    additionalData: `@import "${path.resolve(__dirname, 'src/styles/theme/index.less')}";`,
                },
            },
        },
        server: {
            https: VITE_LISTEN_HTTPS,
            port: VITE_PORT,
            host: true,
            // 本地跨域代理 https://cn.vitejs.dev/config/server-options.html#server-proxy
            proxy: {
                '/api': {
                    // target: 'http://10.123.234.214:19910/api',
                    target: 'https://uat-api.group-ds.com/dt-capybara-service-content/api',
                    changeOrigin: true,
                    rewrite: path => path.replace(/^\/api/, ''),
                },
            },
        },
    };
};
