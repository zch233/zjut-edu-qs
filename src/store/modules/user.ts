import { defineStore } from 'pinia';
import { useLocalStorage } from '@src/utils/storage';
import { ref } from 'vue';
import { getAuthCode } from '@src/api/auth';
import { closeToast, showLoadingToast } from '@src/utils/toast';

export const useStoreUser = defineStore('user', () => {
    const auth = useLocalStorage('auth', {
        token: '',
        orgId: '',
        systemCode: '',
        name: '',
        license: '',
    });
    const authCode = ref('');
    const setAuth = (query: any) => {
        const { token, system_code, org_id, name, license } = query;
        if (token && token !== auth.value.token) auth.value.token = token;
        if (org_id && org_id !== auth.value.org_id) auth.value.org_id = org_id;
        if (system_code && system_code !== auth.value.system_code) auth.value.system_code = system_code;
        if (name && name !== auth.value.name) auth.value.name = name;
        if (license && license !== auth.value.license) auth.value.license = license;
    };
    const authCodeGet = async () => {
        showLoadingToast({ message: '授权中' });
        const { data } = await getAuthCode();
        authCode.value = data;
        closeToast();
    };

    const clearAuth = () => {
        auth.value = {
            token: '',
            orgId: '',
            systemCode: '',
            name: '',
            license: '',
        };
    };

    return {
        auth,
        setAuth,
        clearAuth,
        authCode,
        authCodeGet,
    };
});
