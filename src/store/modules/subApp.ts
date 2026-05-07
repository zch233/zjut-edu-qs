import { defineStore } from 'pinia';
import { ref } from 'vue';

type DispatchData = (e: { type: string; data: any }) => void;

type RequestData = {
    code: string;
    is_back: string;
    system_code: string;
    token: string;
};
export const useStoreSubApp = defineStore('subApp', () => {
    const requestData = ref<Partial<RequestData>>({});
    const dispatchData = ref<DispatchData>(data => undefined);

    return {
        requestData,
        setRequestData: (e: RequestData) => (requestData.value = e),
        dispatchData,
        setDispatchData: (e: DispatchData) => (dispatchData.value = e),
    };
});
