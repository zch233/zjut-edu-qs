import type { FunctionalComponent } from 'vue';
import { computed, defineComponent, nextTick, onMounted, reactive, toRaw, ref } from 'vue';
import QuestionsSingleChoice from '@src/views/Questionnaire/components/Questions/QuestionsSingleChoice.vue';
import QuestionsMultiChoice from '@src/views/Questionnaire/components/Questions/QuestionsMultiChoice.vue';
import QuestionsScoring from '@src/views/Questionnaire/components/Questions/QuestionsScoring.vue';
import QuestionsBlankFilling from '@src/views/Questionnaire/components/Questions/QuestionsBlankFilling.vue';
import QuestionsBriefAnswer from '@src/views/Questionnaire/components/Questions/QuestionsBriefAnswer.vue';
import QuestionsImageUpload from '@src/views/Questionnaire/components/Questions/QuestionsImageUpload.vue';
import QuestionsDate from '@src/views/Questionnaire/components/Questions/QuestionsDate.vue';
import QuestionsDateTime from '@src/views/Questionnaire/components/Questions/QuestionsDateTime.vue';
import { closeToast, showFailToast, showOverlayLoadingToast } from '@src/utils/toast';
import { getDetail, getDetailTemporarily, getPrefillData, getResult } from '@src/views/Questionnaire/server';
import { useRoute, useRouter } from 'vue-router';
import { sendMessage, submitQuestionnaire } from '@src/utils/questionnaire';
import type {
    Questionnaire,
    QuestionnaireLogicsCondition,
    QuestionnaireQuestion,
    QuestionnaireResult,
    QuestionnaireResultResult,
    QuestionnaireResultResultOption,
} from '@src/views/Questionnaire/types';
import QuestionTips from '@src/components/QuestionTips';
import { atob2, isInIframe, isInMicroApp } from '@src/utils';

const checkQuestionRequired = ({ list, answer }: { list: any[]; answer: any }) => {
    // 判断用户所选项是否包含问卷的必填项
    const answerIds = Object.keys(answer);
    const questions = list.filter(v => !v.is_hidden);
    const index = questions.findIndex(v => v.is_required === 1 && !answerIds.includes(v.uuid));
    const appendAnswerId = answerIds.find(key => {
        const item = answer[key];
        let _validate = {};
        try {
            _validate = (typeof item.validate === 'string' ? JSON.parse(item.validate || '{}') : answer[key].validate) || {};
        } catch (e) {
            _validate = {
                type: item.validate,
            };
            console.warn('解析 validate 出错', e);
        }
        if (_validate?.type === 'number') {
            return Number(item.input_value) < _validate.min || Number(item.input_value) > _validate.max;
        } else if (_validate?.type === 'chinese') {
            const _value = item.input_value?.match(new RegExp(_validate.regexp, 'g'))?.join('');
            return !_value || _value?.length > _validate.maxlength;
        } else if (_validate?.type === 'phone') {
            return !item.input_value || item.input_value?.length > _validate.maxlength;
        } else if (_validate?.type === 'length') {
            const _length = item.input_value?.split(',').length;
            return !item.input_value || _length < _validate.min || _length > _validate.max;
        }
        return answer[key].options.find(option => {
            const _custom_setting = typeof option.custom_setting === 'string' ? JSON.parse(option.custom_setting || '{}') : option.custom_setting;
            if (_custom_setting?.required) {
                return (option.is_append_textarea && !option.input_value) || (option.is_append_textarea && !option.select_value);
            }
        });
    });
    const indexAppend = questions.findIndex(v => v.uuid === appendAnswerId);
    if (index !== -1 || indexAppend !== -1) {
        const _index = index >= 0 ? index : indexAppend;
        document.querySelectorAll('.questionnaireSubmit-main-item')[_index].scrollIntoView({ behavior: 'smooth' });
        const message = '请填写完整再提交';
        showFailToast({ message });
        throw { error: message, value: questions[_index] };
    }
};

export interface QuestionnaireData {
    info: Partial<Omit<Questionnaire, 'questions' | 'logics'>>;
    answerOrigin: QuestionnaireResult['result'];
    answer: { [key: string]: Partial<QuestionnaireResultResult> };
    logics: QuestionnaireLogicsCondition[];
    list: Questionnaire['questions'];
}

export type QuestionItemType = FunctionalComponent<
    QuestionnaireQuestion & { index: number; onChange: OptionChangeEvent; type: Exclude<QuestionnaireQuestion['type'], 'tab'>; style: any }
>;

export type OptionChangeEvent = (questionUuid: string, checkedResult: QuestionnaireResultResultOption | QuestionnaireResultResultOption[] | string) => void;
export interface PageMode {
    isResult: boolean;
    isEcho: boolean;
    isFinish: boolean;
    isViewer: boolean;
    isShowAllResult: boolean;
}
export const useQuestionnaire = () => {
    const route = useRoute();
    const router = useRouter();
    const requestData = computed(() => {
        const { goback, ...restQuery } = route.query;
        return {
            ...restQuery,
            result_id: questionnaire.info.result_id || questionnaire.info.last_result_id || route.query.result_id || route.query.last_result_id,
        };
    });
    const pageStatus = reactive({ loading: false, error: false });
    const pageMode = ref<PageMode>({
        isResult: !!route.query.result_id,
        isEcho: !!route.query.last_result_id,
        isFinish: false,
        isViewer: route.query.viewer === 'sWL6E49PaNLeAq',
        isShowAllResult: Number(route.query.isShowAllResult) === 1,
    });
    const questionnaire: QuestionnaireData = reactive({
        info: {},
        answerOrigin: [],
        answer: {},
        logics: [],
        list: [],
    });
    const generateQuestionItem = () => {
        const getQuestionNode = (type: 'radio' | 'checkbox' | 'textarea' | 'photo_img' | 'date' | 'dateTime') => {
            const typeMap = {
                radio: QuestionsSingleChoice,
                checkbox: QuestionsMultiChoice,
                photo_img: QuestionsImageUpload,
                3: QuestionsScoring,
                4: QuestionsScoring,
                5: QuestionsScoring,
                6: QuestionsBlankFilling,
                textarea: QuestionsBlankFilling || QuestionsBriefAnswer,
                date: QuestionsDate,
                dateTime: QuestionsDateTime,
            };
            return typeMap[type] || defineComponent({ setup: () => () => <div>暂不支持填写</div> });
        };
        const handleOptionChange: OptionChangeEvent = (questionUuid, checkedResult) => {
            const current = questionnaire.list.find(v => v.uuid === questionUuid);
            questionnaire.answer = {
                ...toRaw(questionnaire.answer), // 取消 proxy，解决 window.postMessage 数据传输问题
                [questionUuid]: {
                    ...current,
                    uuid: questionUuid,
                    question_id: current?.question_id,
                    type: current?.type,
                    input_value: typeof checkedResult === 'object' ? '' : checkedResult,
                    options: typeof checkedResult === 'object' ? ([] as QuestionnaireResultResultOption[]).concat(checkedResult) : [],
                },
            };
        };
        const QuestionItem: QuestionItemType = (props, context) => {
            const getIndex = (item: QuestionnaireQuestion) => questionnaire.list.findIndex(v => v.uuid === item.uuid);
            const QuestionNode = getQuestionNode(props.type);

            return (
                <div class='questionnaireSubmit-main-item' style={props.style} key={props.uuid}>
                    <p class='questionnaireSubmit-main-item-title'>
                        {props.is_required === 1 && <span class='dangerColor'>*</span>}
                        {(props.index === undefined ? getIndex(props) : props.index) + 1}.{props.title}
                    </p>
                    <div class='questionnaireSubmit-main-item-content'>
                        <QuestionNode
                            validate={props.validate}
                            options={
                                pageMode.value.isFinish && !pageMode.value.isShowAllResult
                                    ? props.options
                                    : questionnaire.list.find(v => v.uuid === props.uuid)?.options
                            }
                            onChange={(...event) => {
                                handleOptionChange(...event);
                                context.emit('change', ...event);
                            }}
                            questionUuid={props.uuid}
                            score={questionnaire.answer[props.uuid]?.input_value}
                            imgUrl={questionnaire.answer[props.uuid]?.img_url}
                            answer={
                                ['textarea', 'date', 'dateTime', 'photo_img'].includes(questionnaire.answer[props.uuid]?.type)
                                    ? questionnaire.answer[props.uuid]?.input_value?.toString()
                                    : questionnaire.answer[props.uuid]?.options
                            }
                        />
                    </div>
                    {props.descpt && Number(props.is_open_descpt) === 1 && (
                        <div class='questionnaireSubmit-main-item-tips'>
                            <QuestionTips text={props.descpt} lineClamp='2' />
                        </div>
                    )}
                </div>
            );
        };
        return QuestionItem;
    };
    const scrollToDesignateQuestion = async (info: QuestionnaireData['info']) => {
        if (!info || Object.keys(info).length === 0) return;
        await nextTick();
        if (info.title?.includes('胃癌') && !((pageMode.value.isResult || pageMode.value.isViewer) && pageMode.value.isFinish)) {
            document.querySelectorAll('.questionnaireSubmit-main-item')[7]?.scrollIntoView();
        }
        if (info.title?.includes('肺癌') && !((pageMode.value.isResult || pageMode.value.isViewer) && pageMode.value.isFinish)) {
            document.querySelectorAll('.questionnaireSubmit-main-item')[9]?.scrollIntoView();
        }
    };
    const getQuestionnaire = async () => {
        const { data } = await getDetail(requestData.value).catch(e => {
            pageStatus.error = true;
            throw e;
        });
        const { questions, logics: dataLogics, ...info } = data;
        questionnaire.info = info;
        questionnaire.list = questions;
        questionnaire.logics = (dataLogics && JSON.parse(dataLogics).conditions) || [];
        if (!(isInIframe || isInMicroApp)) {
            if (info.title) {
                document.title = info.title;
            }
        }
        await scrollToDesignateQuestion(questionnaire.info);
        if (data.result_id) {
            pageMode.value.isResult = true;
        }
        if (data.last_result_id) {
            pageMode.value.isEcho = true;
        }
        sendMessage('getDetail', data);
    };
    const getQuestionnairePrefillData = async () => {
        const question_id = questionnaire.list.filter(item => !!item.is_prefill).map(item => item.question_id);
        if (!question_id.length) return;
        const { data } = await getPrefillData({ ...requestData.value, question_id });
        questionnaire.answer = Object.keys(data).reduce((obj, cur) => {
            const currentQuestion = questionnaire.list.find(item => item.question_id === Number(cur));
            return {
                ...obj,
                [currentQuestion.uuid]: {
                    ...currentQuestion,
                    ...(typeof data[cur] === 'string'
                        ? { input_value: data[cur] }
                        : {
                              options: currentQuestion.options.filter(
                                  option => !![].concat(data[cur])?.filter?.(optionId => optionId === option.option_id).length
                              ),
                          }),
                },
            } as QuestionnaireData['answer'];
        }, {} as QuestionnaireData['answer']);
    };
    const handleQuestionnaireResult = async data => {
        const resultData = (data.result || []) as QuestionnaireResult['result'];
        questionnaire.answerOrigin = resultData.filter(v => !v.is_hidden);
        questionnaire.answer = (pageMode.value.isShowAllResult ? questionnaire.list : questionnaire.answerOrigin).reduce((res, currentItem) => {
            const originQuestion = pageMode.value.isShowAllResult ? currentItem : questionnaire.list.find(v => v.uuid === currentItem.uuid);
            const currentAnswer = pageMode.value.isShowAllResult ? resultData.find(v => v.uuid === currentItem.uuid) : currentItem;
            return Object.assign(res, {
                [currentAnswer.uuid]: {
                    ...currentAnswer,
                    question_id: originQuestion?.question_id,
                    options: ['textarea', 'date', 'dateTime', 'photo_img'].includes(originQuestion?.type)
                        ? []
                        : currentAnswer.options.map(v => ({
                              ...v,
                              custom_setting: typeof v.custom_setting === 'string' ? JSON.parse(v.custom_setting) : v.custom_setting,
                              option_id: questionnaire.list.find(v => v.uuid === currentAnswer.uuid)?.options.find(o => v.uuid === o.uuid)?.option_id,
                          })),
                },
            });
        }, {});
        pageMode.value.isFinish = !!data.wenjuan.is_finished;
        await scrollToDesignateQuestion(questionnaire.info);
    };
    const getQuestionnaireResult = async () => {
        const { data } = await getResult(requestData.value).catch(e => {
            pageStatus.error = true;
            throw e;
        });
        await handleQuestionnaireResult(data);
        sendMessage('getResult', data);
    };
    const getQuestionnairePrefillDataBusiness = () => {
        if (route.query.business_field) {
            const result = JSON.parse(atob2(decodeURIComponent(route.query.business_field as string)));
            const _list = questionnaire.list.filter(v => v.business_field);
            questionnaire.answer = result.reduce((result, business) => {
                const currentQuestion = business.uuid
                    ? questionnaire.list.find(v => v.uuid === business.uuid)
                    : _list.find(v => v.business_field.field === business.field);
                if (!currentQuestion) return result;
                return {
                    ...result,
                    [currentQuestion.uuid]: {
                        ...currentQuestion,
                        ...(['textarea', 'date', 'dateTime', 'photo_img'].includes(currentQuestion.type)
                            ? { input_value: business.value }
                            : {
                                  options: currentQuestion.options
                                      .filter(
                                          option =>
                                              !!business.value
                                                  ?.toString?.()
                                                  .split(',')
                                                  ?.filter?.(optionValue => optionValue === option.text).length
                                      )
                                      .map((v, i) => ({
                                          ...v,
                                          select_value: business.select_value ? business.select_value.split(',')[i]?.replace('_', ',') : '',
                                          input_value: business.input_value ? business.input_value.split(',')[i] : '',
                                      })),
                              }),
                    },
                };
            }, {} as QuestionnaireData['answer']);
        }
    };
    const _submitQuestionnaire = (params?: Record<PropertyKey, any>) =>
        submitQuestionnaire(
            { ...{ ...route.query, ...requestData.value }, ...params, questions: Object.values(toRaw(questionnaire.answer)).filter(Boolean) },
            router
        );
    const submitQuestionnaireTemporarily = () => _submitQuestionnaire({ is_tentative: 1 });
    const getQuestionnaireTemporarily = async () => {
        if (Number(questionnaire.info.is_tentative) === 1 && !pageMode.value.isViewer && !pageMode.value.isResult && !pageMode.value.isFinish) {
            const { data } = await getDetailTemporarily(requestData.value);
            await handleQuestionnaireResult(data);
            sendMessage('getResult', data);
        }
    };
    onMounted(async () => {
        pageStatus.loading = true;
        try {
            await getQuestionnaire();
            await getQuestionnairePrefillData();
            getQuestionnairePrefillDataBusiness();
            await getQuestionnaireTemporarily();
            if (pageMode.value.isResult || pageMode.value.isEcho) await getQuestionnaireResult();
        } catch (e) {
            console.error(e);
            pageStatus.error = true;
        }

        pageStatus.loading = false;
    });
    return {
        pageMode,
        pageStatus,
        questionnaire,
        submitQuestionnaire: _submitQuestionnaire,
        submitQuestionnaireTemporarily,
        checkQuestionRequired,
        QuestionItem: generateQuestionItem(),
        setAnswer: (e: QuestionnaireData['answer']) => (questionnaire.answer = e),
    };
};
