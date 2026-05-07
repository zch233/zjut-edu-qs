/// <reference types="vite/client" />

type ViteEnv_VITE_UNPLUGINS_COMPONENTS =
    | 'VueUseComponents'
    | 'ElementPlus'
    | 'NaiveUi'
    | 'Vant'
    | 'AntDesign'
    | 'Arco'
    | 'DevUi'
    | 'ElementUi'
    | 'HeadlessUi'
    | 'Idux'
    | 'Inkline'
    | 'LayuiVue'
    | 'PrimeVue'
    | 'Quasar'
    | 'TDesign'
    | 'Varlet'
    | 'Veui'
    | 'Vuetify3'
    | 'Vuetify'
    | 'ViewUi';
interface ViteEnv {
    VITE_APP_TITLE: string;
    VITE_APP_STORAGE_KEY: string;
    VITE_APP_TAG: string;
    VITE_APP_API_URL: string;
    VITE_APP_VUEX_PERSISTED_KEY: string;
    VITE_PORT: number;
    VITE_PUBLIC_PATH: string;
    VITE_USE_CDN: boolean;
    VITE_DROP_CONSOLE: boolean;
    VITE_LISTEN_HTTPS: boolean;
    VITE_DROP_DEBUG: boolean;
    VITE_BUILD_COMPRESS: 'gzip' | 'brotli' | 'none';
    VITE_BUILD_COMPRESS_DELETE_ORIGIN_FILE: boolean;
    VITE_LEGACY: boolean;
    VITE_USE_IMAGEMIN: boolean;
    VITE_UNPLUGINS_IMPORTS: ViteEnv_VITE_UNPLUGINS_COMPONENTS;
    VITE_VUE_DEFINE_MODEL: boolean;
}
