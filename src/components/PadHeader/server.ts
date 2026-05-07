import { request } from '@src/utils/request';

export const upload = (data: FormData) =>
    request({
        url: '/img_process',
        baseURL: '/apii',
        method: 'post',
        responseType: 'blob',
        data,
    });
