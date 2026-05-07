import type { AxiosResponse } from 'axios';
import queryString from 'query-string';

export const getImageUrl = (path: string) => new URL(`../assets/${path}`, import.meta.url).href;

export const getURLParams = (key?: string) => (key ? queryString.parse(window.location.search)[key] : queryString.parse(window.location.search));

export const getBrowser = () => {
    return {
        versions: (() => {
            const u = window.navigator.userAgent;
            return {
                //移动终端浏览器版本信息
                trident: u.indexOf('Trident') > -1, //IE内核
                presto: u.indexOf('Presto') > -1, //opera内核
                webKit: u.indexOf('AppleWebKit') > -1, //苹果、谷歌内核
                gecko: u.indexOf('Gecko') > -1 && u.indexOf('KHTML') === -1, //火狐内核
                mobile: !!u.match(/AppleWebKit.*Mobile.*/), //是否为移动终端
                ios: !!u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/), //ios终端
                android: u.indexOf('Android') > -1 || u.indexOf('Linux') > -1, //android终端或者uc浏览器
                iPhone: u.indexOf('iPhone') > -1, //是否为iPhone或者QQHD浏览器
                iPad: u.indexOf('iPad') > -1, //是否iPad
                dingtalk: u.indexOf('DingTalk') > -1, //是否为钉钉内部
                alipay: u.indexOf('AlipayClient') > -1, //是否为支付宝
                wechat: /MicroMessenger/i.test(u), //是否微信中
                webApp: u.indexOf('Safari') === -1, //是否web应该程序，没有头部与底部
                dtDreamApp: u.toLowerCase().indexOf('dtdreamweb') > -1, // 浙里办 APP
                alipayMini: u.toLowerCase().indexOf('miniprogram') > -1 && u.toLowerCase().indexOf('alipay') > -1, // 浙里办支付宝小程序
            };
        })(),
        language: window.navigator.language.toLowerCase(),
    };
};

export const getEnv = (): string => import.meta.env.MODE;

export const isDevMode = (): boolean => getEnv() === 'development';

export const isProdMode = (): boolean => import.meta.env.PROD;

// 注意：需要配置 axios config 的 responseType: 'blob'
export const downloadFile = (response: AxiosResponse) => {
    return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = function () {
            try {
                const jsonData = JSON.parse(this.result as any); // 成功 说明是普通对象数据
                console.error('非文件流响应');
                reject(jsonData);
            } catch (err) {
                // 解析成对象失败，说明是正常的文件流
                const blob = new Blob([response.data]);
                // 本地保存文件
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                // TODO：注意这里的 headers 用于获取文件名称，确保后台已经返回正确字段
                const filename = response?.headers?.['content-disposition']?.split('filename*=')?.[1]?.substr(7);
                link.setAttribute('download', decodeURI(filename));
                document.body.appendChild(link);
                link.click();
                resolve(response.data);
            }
        };
        fileReader.readAsText(response.data);
    });
};

export const isLandscapeOrientation = window.orientation === 180 || window.orientation === 0;

export const goBackWithoutIframe = (params: { goback?: string; [key: string]: any }) => {
    // 如果不在 iframe 中
    if (window.frames.length === window.parent.frames.length) {
        const gobackUrl = (params.goback || getURLParams('goback')) as string;
        const { goback, ...restParams } = params;
        if (gobackUrl) {
            if (gobackUrl.indexOf('http') >= 0) {
                const backURL = decodeURIComponent(gobackUrl);
                window.location.replace(
                    backURL +
                        `${new URL(backURL).hash.includes('?') ? '&' : '?'}${(Object.keys(restParams) as (keyof typeof restParams)[])
                            .map(key => `${key}=${restParams[key]}`)
                            .join('&')}`
                );
            } else {
                window.history.back();
            }
        } else {
            window.location.reload();
        }
    }
};

export const sleep = (ms: number, callback?: () => void) => {
    return new Promise(resolve =>
        setTimeout(async () => {
            await (callback ? callback?.() : void 0);
            resolve(true);
        }, ms)
    );
};

/**
 * 文档地址：https://release.group-ds.com/dev-newbee-handbook/utils/bom.html#isInIframe
 */
export const isInIframe = () => window.frames.length !== window.parent.frames.length;

/**
 * 文档地址：https://release.group-ds.com/dev-newbee-handbook/utils/bom.html#isInMicroApp
 */
// @ts-expect-error window __MICRO_APP_ENVIRONMENT__
export const isInMicroApp = (): boolean => window.__MICRO_APP_ENVIRONMENT__;

export const isCodeMode = () =>
    window.location.href.includes('http://168.100.1.85:30080') ||
    window.location.href.includes('http://192.168.110.65:30080') ||
    window.location.href.includes('http://192.168.6.116:30011') ||
    window.location.href.includes('http://172.16.10.121:30080') ||
    window.location.href.includes('http://192.168.6.116:30021') ||
    window.location.href.includes('https://release.saygoodhealth.com') ||
    window.location.href.includes('https://release.group-ds.com') ||
    // window.location.href.includes('https://demo.group-ds.com') ||
    window.location.href.includes('https://apps.g-mpas.com') ||
    window.location.href.includes('localhost') ||
    window.location.href.includes('10.123.234');

/**
 * 文档地址：https://release.group-ds.com/dev-newbee-handbook/utils/utils.html#btoa2
 */
export const btoa2 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

/**
 * 文档地址：https://release.group-ds.com/dev-newbee-handbook/utils/utils.html#atob2
 */
export const atob2 = (text: string) => new TextDecoder().decode(Uint8Array.from(atob(text), c => c.charCodeAt(0)));
