import { createRouter, createWebHashHistory } from 'vue-router';

const routes: any[] = [
    { path: '/', redirect: '/submit' },
    { path: '/resultMain', redirect: '/submit' },
    {
        path: '/submit',
        name: 'QuestionnaireSubmit',
        component: () => import('@src/views/Questionnaire/Submit'),
    },
    {
        path: '/result',
        name: 'QuestionnaireResult',
        component: () => import('@src/views/Questionnaire/Result'),
    },
    {
        path: '/result/success',
        name: 'QuestionnaireResultSuccess',
        component: () => import('@src/views/Questionnaire/Result/Success.vue'),
    },
    {
        path: '/mmse',
        name: 'MMSE',
        component: () => import('@src/views/AD/MMSE/index.vue'),
    },
    {
        path: '/moca',
        name: 'MoCA',
        component: () => import('@src/views/AD/MoCA/index.vue'),
    },
    {
        path: '/jkjy',
        name: 'JKJY',
        component: () => import('@src/views/AD/JKJY/index.vue'),
    },
    {
        path: '/hamd',
        name: 'HAMD',
        component: () => import('@src/views/AD/HAMD/index.vue'),
    },
    {
        path: '/gds',
        name: 'GDS',
        component: () => import('@src/views/AD/GDS/index.vue'),
    },
    {
        path: '/ais',
        name: 'AIS',
        component: () => import('@src/views/AD/AIS/index.vue'),
    },
    {
        path: '/ycjy',
        name: 'YCJY',
        component: () => import('@src/views/AD/YCJY/index.vue'),
    },
    {
        path: '/szfh',
        name: 'SZFH',
        component: () => import('@src/views/AD/SZFH/index.vue'),
    },
    { path: '/auth', name: 'Auth', meta: { title: '出错了' }, component: () => import('@src/views/Auth/index.vue') },
    {
        path: '/:catchAll(.*)',
        redirect: { name: 'Auth', query: { type: '404' } },
    },
];

export const router = createRouter({
    history: createWebHashHistory(),
    routes,
});
