import { request } from '@src/utils/request';

export const getDetail = (params: { code: string }) =>
    request({
        url: '/center/wenjuan/show',
        method: 'get',
        params,
    });
