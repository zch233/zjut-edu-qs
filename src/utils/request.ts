import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosPromise } from 'axios';
import axios from 'axios';
import { router } from '@src/router';
import { useStoreUser } from '@src/store/modules/user';
import { showFailToast } from '@src/utils/toast';
import md5 from 'md5';
import { cryptoInInterceptors } from 'gupo-gm-crypto';
import { getRealURL } from '@src/utils/formmat';

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
    multiple?: boolean; // 是否可以进行多次请求
    customRequestKey?: string; // 请求的唯一 key
}

interface CustomAxiosInstance extends AxiosInstance {
    (config: CustomAxiosRequestConfig): AxiosPromise;
    (url: string, config?: CustomAxiosRequestConfig): AxiosPromise;
}

console.warn(window.location.href, 11);
console.warn((window.rawWindow || window).location.href, 22);

export const request: CustomAxiosInstance = axios.create({
    baseURL:
        (!/^[\d.]+$/.test(window.location.hostname) && import.meta.env.VITE_APP_API_URL_ORIGIN ? import.meta.env.VITE_APP_API_URL_ORIGIN : '') +
        getRealURL(import.meta.env.VITE_APP_API_URL),
    timeout: 120 * 1000,
});

cryptoInInterceptors(request); // TODO: 注意这里的顺序，需要在你所有的 interceptors.request 之前

const generateCustomRequestKey = () => '' + Date.now() + Math.random();

export const delayRequest = (axiosRequestConfig: CustomAxiosRequestConfig) => {
    const customRequestKey = generateCustomRequestKey();
    const config = { ...axiosRequestConfig, isDelayRequest: true, ...(axiosRequestConfig.multiple ? { customRequestKey } : undefined) };
    return {
        customRequestKey,
        start: () => request(config),
        cancel: () => removePending(config),
    };
};

export const pending = new Map();
export const generateURL = (config: CustomAxiosRequestConfig) =>
    [config.method, config.url?.replace(import.meta.env.VITE_APP_API_URL, ''), config.customRequestKey].filter(Boolean).join('&');

const addPending = (config: CustomAxiosRequestConfig) => {
    const url = generateURL(config);
    config.cancelToken =
        config.cancelToken ||
        new axios.CancelToken(cancel => {
            if (!pending.has(url)) {
                // 如果 pending 中不存在当前请求，则添加进去
                pending.set(url, cancel);
            }
        });
};
/**
 * 移除请求
 * @param {Object} config
 */
const removePending = (config: CustomAxiosRequestConfig) => {
    const url = generateURL(config);
    if (pending.has(url)) {
        // 如果在 pending 中存在当前请求标识，且没有禁用，需要取消当前请求，并且移除
        const cancel = pending.get(url);
        cancel();
        pending.delete(url);
    }
};
/**
 * 清空 pending 中的请求（在路由跳转时调用）
 */
export const clearPending = () => {
    pending.forEach(cancel => cancel());
    pending.clear();
};

request.interceptors.request.use(
    (config: CustomAxiosRequestConfig) => {
        const { auth, authCode } = useStoreUser();
        const result_id = config?.data?.result_id || config?.params?.result_id;
        if (auth.token) {
            (config.headers as any)['Authorization'] = auth.token;
        }
        if (result_id) {
            (config.headers as any)['x-gp-rid'] = md5(`bmo-question-api${result_id}`);
        }
        if (authCode) {
            (config.headers as any)['auth-code'] = authCode;
        }
        if (config.multiple) {
            config.customRequestKey = config.customRequestKey || generateCustomRequestKey();
        } else {
            removePending(config); // 在请求开始前，对之前的请求做检查取消操作，除了配置了 multiple 的请求
        }
        addPending(config); // 将当前请求添加到 pending 中
        return config;
    },
    err => {
        // Do something with index error
        showFailToast({ message: '客户端网络错误' });
        throw err;
    }
);

// Add a response interceptor
request.interceptors.response.use(
    (response: AxiosResponse) => {
        // Do something with response data
        removePending(response.config); // 在请求结束后，移除本次请求
        const data = response.data;
        if (data instanceof Blob) {
            return data;
        } else {
            if (data.code == '200') {
                return data;
            } else if (data.code === '1000') {
                showFailToast({ message: '用户授权失败，请重试' });
                useStoreUser().authCodeGet();
            } else {
                console.error('😭😭😭', response);
                showFailToast({ message: data.message || '出错了' });
                throw data;
            }
        }
    },
    err => {
        if (err?.code === 'ECONNABORTED') showFailToast({ message: '网络超时，请稍后重试！' });
        else if (err?.code === 'ERR_NETWORK') showFailToast({ message: '貌似断网了喔~~' });
        else if (err?.code === 'ERR_CANCELED') throw new Error('💩💩💩请求已取消');
        else showFailToast({ message: err?.message || '服务器开小差了，请刷新重试' });
        removePending(err.config); // 在请求结束后，移除本次请求
        throw err;
    }
);
