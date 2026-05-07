import { request } from '@src/utils/request';

interface Login {
    phone: string;
    pwd: string;
}

export const login = (data: Login) =>
    request({
        url: '/api/driver/login',
        method: 'post',
        data,
    });
