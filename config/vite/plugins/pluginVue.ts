import vue from '@vitejs/plugin-vue';

export const configPluginVue = ({ VITE_VUE_DEFINE_MODEL }: ViteEnv) =>
    vue({
        script: {
            defineModel: VITE_VUE_DEFINE_MODEL,
        },
        template: {
            compilerOptions: {
                // 注册自定义组件micro-app 防止控制台警告
                isCustomElement: tag => /^micro-app/.test(tag),
            },
        },
    });
