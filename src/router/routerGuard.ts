import { router } from '@src/router/index';
import { isNavigationFailure } from 'vue-router';
import { useStoreUser } from '@src/store/modules/user';
import { getURLParams, isCodeMode } from '@src/utils';
import { initCrypto } from 'gupo-gm-crypto';

router.beforeEach(async to => {
    await initCrypto({ baseURLs: import.meta.env.VITE_APP_API_URL, debug: 'cancelKey', log: false }); // 支持传入数组适配多个后端接口的情况： { baseURLs: [APP_API_URL, /*...*/] }
    const { setAuth, authCodeGet, authCode } = useStoreUser();
    setAuth(to.query || getURLParams());
    if (isCodeMode() && !authCode) {
        await authCodeGet();
    }
});
router.afterEach((to, from, failure) => {
    if (isNavigationFailure(failure)) {
        console.error('路由错误啦', failure);
    }
});
