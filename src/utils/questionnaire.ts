import { closeToast, showLoadingToast } from '@src/utils/toast';
import { submit } from '@src/views/Questionnaire/server';
import { showDialog } from '@src/utils/dialog';
import { goBackWithoutIframe, sleep } from '@src/utils/index';
import type { Router } from 'vue-router';

export const submitQuestionnaire = async ({ result_id, ..._submitData }: any, router?: Router) => {
    const submitData = generateSubmitData(_submitData);
    sendMessage('beforeSubmit', submitData);
    const data = await submitRequest(submitData);
    if (_submitData.showDelay) await showDelayLoading(_submitData);
    await showHintMessage(data);
    const submitMessage = _submitData.is_tentative === 1 ? '保存成功' : '提交成功';
    if (_submitData.hideSubmitDialog !== '1') await showDialog({ message: submitMessage, confirmButtonColor: 'var(--van-blue)' });
    sendMessage('submit', { ...submitData, result_id: data.result_id, response: data });
    linkAfterSubmit(_submitData, data, router);
};

const showHintMessage = async (responseData: any) => {
    if (responseData.is_again === 1) {
        await showDialog({ title: '提示', message: responseData.hint_message || '建议您重新填写问卷' });
        window.location.reload();
        throw new Error('需要重新填写');
    }
};

const linkAfterSubmit = (_submitData: any, responseData: any, router?: Router) => {
    if (_submitData.showResult) {
        router?.replace({
            name: 'QuestionnaireResult',
            query: {
                result_id: responseData.result_id,
                code: _submitData.code,
                hiddenButtonDetail: _submitData.hiddenButtonDetail,
                hideTotalScore: _submitData.hideTotalScore,
                hideScore: _submitData.hideScore,
            },
        });
        return;
    } else if (_submitData.showResultSuccess) {
        router?.replace({ name: 'QuestionnaireResultSuccess', query: { result_id: responseData.result_id, ..._submitData } });
        return;
    }
    goBackWithoutIframe({ result_id: responseData.result_id, code: _submitData.code, goback: _submitData.goback });
};

const generateSubmitData = (_submitData: any) => {
    let is_completed = 1;
    return {
        is_completed: _submitData.questions.reduce((res: boolean, cur: any) => {
            if (_submitData.finishType === 'options') {
                cur[cur.options ? 'options' : 'options_group']?.map((v: any) => typeof v.input_value !== 'number' && (is_completed = 2));
            } else {
                if (cur.options_group) {
                    cur.options_group.map((v: any) => typeof v.input_value !== 'number' && (is_completed = 2));
                } else {
                    if (typeof cur.input_value !== 'number') {
                        is_completed = 2;
                    }
                }
            }
            return is_completed;
        }, 0),
        ..._submitData,
    };
};

const submitRequest = async (submitData: any) => {
    showLoadingToast();
    const { data } = await submit(submitData);
    closeToast();
    return data;
};

const showDelayLoading = async (_submitData: any) => {
    showLoadingToast({ message: '结果正在计算中...' });
    await sleep(Number(_submitData.showDelay) || 5000);
    closeToast();
};

export const sendMessage = (type: string, data: any) => {
    const postData = { type, data: JSON.parse(JSON.stringify(data)) };
    window.parent.postMessage(postData, '*');
    window.microApp?.forceDispatch(postData);
    window.wx?.miniProgram?.postMessage({ data: postData });
    if (type === 'submit') {
        window.wx?.miniProgram?.navigateBack();
    }
};
