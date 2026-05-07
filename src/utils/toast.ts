import {
    showToast as UIShowToast,
    showLoadingToast as UIShowLoadingToast,
    showSuccessToast as UIShowSuccessToast,
    showFailToast as UIShowFailToast,
    closeToast as UICloseToast,
    type ToastOptions,
} from 'vant';

export const showLoadingToast = (options?: ToastOptions) => UIShowLoadingToast({ message: '加载中...', duration: 0, forbidClick: true, ...options });

export const showOverlayLoadingToast = (options?: ToastOptions) =>
    UIShowLoadingToast({ message: '加载中...', duration: 0, forbidClick: true, overlay: true, ...options });

export const closeToast = (all?: boolean) => UICloseToast(all);

export const showSuccessToast = (options?: ToastOptions) => UIShowSuccessToast({ message: '操作成功', ...options });

export const showFailToast = (options?: ToastOptions) => UIShowFailToast({ message: '出错了', ...options });

export const showToast = (options?: ToastOptions) => UIShowToast({ message: '出错了', ...options });
