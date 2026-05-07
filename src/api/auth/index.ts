import { request } from '@src/utils/request';

export const getUser = () =>
    request({
        url: '/admin/getmemberinfo',
        method: 'post',
        multiple: false,
    });

export const getAuthCode = () =>
    request({
        url: '/get-authcode',
        method: 'get',
        params: { app_id: 'ai-xiaogu-health-api' },
    });
