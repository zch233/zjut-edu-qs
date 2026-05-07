import { request } from '@src/utils/request';
import type { Questionnaire } from '@src/views/Questionnaire/types';

export const getDetail = (params: { code: string }) =>
    request<Questionnaire>({
        url: '/center/answer/show',
        method: 'get',
        params,
    });

export const getDetailTemporarily = (params: { code: string; token: string }) =>
    request({
        url: '/center/result/show-tentive',
        method: 'get',
        params,
    });

export const submit = (data: { questions: any[]; code: string; token?: string; is_finish: boolean }) =>
    request({
        url: '/center/answer/submit',
        method: 'post',
        data,
    });

export interface ResultParams {
    code: string;
    token?: string;
    result_id: string;
}

export const getResult = (params: ResultParams) =>
    request({
        url: '/center/result/show',
        method: 'get',
        params,
    });

export const getPrefillData = (params: { question_id: number[] }) =>
    request<{ [key: string]: number[] | number | string }>({
        url: '/center/answer/get-prefill-data',
        method: 'get',
        params,
    });

export const updateImage = (data: File) =>
    request<{ key: string; url: string }[]>({
        url: '/upload',
        method: 'post',
        data,
        multiple: true,
        transformRequest: [
            function (data) {
                const formData = new FormData();
                formData.append('img', data);
                return formData;
            },
        ],
    });
