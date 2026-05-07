import type { Ref } from 'vue';
import { computed, defineComponent, inject, ref, toRaw } from 'vue';
import { GupoButton } from '@src/components/UI';
import { showFailToast } from '@src/utils/toast';
import { QuestionnaireHeader } from '@src/views/Questionnaire/components/QuestionnaireHeader';
import { useRoute } from 'vue-router';
import type { Questionnaire } from '@src/views/Questionnaire/types';
import type { QuestionItemType, QuestionnaireData } from '@src/views/Questionnaire/utils';

export default defineComponent({
    name: 'ScaleQuestionnaire',
    emits: ['submit'],
    setup(props, context) {
        const route = useRoute();
        const { answer, list, QuestionItem, info, logics, setAnswer } = inject('questionnaire') as {
            answer: Ref<QuestionnaireData['answer']>;
            list: Ref<QuestionnaireData['list']>;
            QuestionItem: QuestionItemType;
            info: Ref<QuestionnaireData['info']>;
            logics: Ref<QuestionnaireData['logics']>;
            setAnswer: (e: QuestionnaireData['answer']) => void;
        };
        const scaleQuestionList = ref(list.value.map(v => ({ ...v, display: true })));
        const scaleQuestionListDisplay = computed(() => scaleQuestionList.value.filter(v => v.display));
        const scaleQuestionCollector = ref<typeof scaleQuestionListDisplay.value>([]);
        const getFirstUuidId = (arr: Questionnaire['questions']) => [...arr].shift()?.uuid || [...arr].shift();
        const getLastUuidId = (arr: Questionnaire['questions']) => [...arr].pop()?.uuid || [...arr].pop();

        return () => (
            <>
                <QuestionnaireHeader {...info.value} />
                {scaleQuestionCollector.value.length > 0 && (
                    <QuestionItem
                        style={{ 'min-height': '40vh' }}
                        {...scaleQuestionListDisplay.value.find(v => v.uuid === getLastUuidId(scaleQuestionCollector.value))}
                        onChange={(questionUuid, checkedResult) => {
                            // maeSelect 就是当前的 question uuid // 拿到当前 question 所有关于 next 的逻辑
                            const logicsCurrentQuestionAllNext = logics.value.filter(v => v.maeSelect === questionUuid && v.atoOperation === 'next');
                            const logicsCurrentQuestionCurrentNext = logicsCurrentQuestionAllNext.filter(v =>
                                []
                                    .concat(checkedResult)
                                    .map(v => v.uuid)
                                    .includes(v.maeOption)
                            );
                            // 拿到除该选项以外的 next 逻辑
                            const logicsCurrentOptionSiblingNext = logicsCurrentQuestionAllNext
                                .filter(
                                    v =>
                                        ![]
                                            .concat(checkedResult)
                                            .map(v => v.uuid)
                                            .includes(v.maeOption)
                                )
                                .reduce((a, b) => a.concat(a.map(v => v.atoOption).includes(b.atoOption) ? [] : b), []); // 这个reduce是去重
                            scaleQuestionList.value = toRaw(scaleQuestionList.value).map(v => {
                                logicsCurrentQuestionAllNext.map(v => v.atoOption).includes(v.uuid) && (v.display = true); // 先恢复本题相关所有的逻辑
                                logicsCurrentOptionSiblingNext.map(v => v.atoOption).includes(v.uuid) && (v.display = false); // 再隐藏除该选项外的逻辑
                                logicsCurrentQuestionCurrentNext.map(v => v.atoOption).includes(v.uuid) && (v.display = true);
                                return v;
                            });
                        }}
                    />
                )}
                <div class='questionnaireSubmit-footer'>
                    {scaleQuestionCollector.value.length <= 0 ? (
                        <GupoButton
                            type='primary'
                            block
                            round
                            onClick={() => (scaleQuestionCollector.value = [getFirstUuidId(scaleQuestionListDisplay.value)])}
                        >
                            {route.query.startButtonText ? decodeURIComponent(route.query.startButtonText as string) : '开始答题'}
                        </GupoButton>
                    ) : (
                        <>
                            {scaleQuestionCollector.value.length > 0 && (
                                <GupoButton
                                    type='primary'
                                    plain
                                    block
                                    round
                                    onClick={() => {
                                        setAnswer({
                                            ...toRaw(answer.value), // 取消 proxy，解决 window.postMessage 数据传输问题
                                            [getLastUuidId(scaleQuestionCollector.value)]: undefined,
                                        });
                                        scaleQuestionCollector.value = scaleQuestionCollector.value.slice(0, -1);
                                    }}
                                >
                                    上一步
                                </GupoButton>
                            )}
                            {getLastUuidId(scaleQuestionCollector.value) === getLastUuidId(scaleQuestionListDisplay.value) ? (
                                <GupoButton
                                    type='primary'
                                    block
                                    round
                                    onClick={() => {
                                        const currentQuestion = scaleQuestionListDisplay.value.find(
                                            v => v.uuid === getLastUuidId(scaleQuestionCollector.value)
                                        );
                                        if (currentQuestion!.is_required === 1) {
                                            const currentAnswer = answer.value[currentQuestion.uuid];
                                            if (!currentAnswer || (['radio', 'checkbox'].includes(currentAnswer.type!) && !currentAnswer.options!.length)) {
                                                showFailToast({ message: '请先作答' });
                                                return;
                                            }
                                        }
                                        context.emit('submit');
                                    }}
                                >
                                    提交
                                </GupoButton>
                            ) : (
                                <GupoButton
                                    type='primary'
                                    block
                                    round
                                    onClick={() => {
                                        const currentQuestion = scaleQuestionListDisplay.value.find(
                                            v => v.uuid === getLastUuidId(scaleQuestionCollector.value)
                                        )!;
                                        if (currentQuestion!.is_required === 1) {
                                            const currentAnswer = answer.value[currentQuestion.uuid];
                                            if (!currentAnswer || (['radio', 'checkbox'].includes(currentAnswer.type!) && !currentAnswer.options!.length)) {
                                                showFailToast({ message: '请先作答' });
                                                return;
                                            }
                                        }
                                        const logicsCurrentQuestionAllTo = logics.value.filter(
                                            v => v.maeSelect === currentQuestion.uuid && v.atoOperation === 'to'
                                        ); // maeSelect 就是当前的 question uuid // 拿到当前 question 所有关于 to 的逻辑
                                        let currentOption = null;
                                        if (answer.value[currentQuestion.uuid]?.options?.length) {
                                            // 即使是 checkbox ，也取第一个有逻辑选项的 uuid
                                            currentOption = answer.value[currentQuestion.uuid]?.options?.find(v =>
                                                logicsCurrentQuestionAllTo.map(v => v.maeOption).includes(v.uuid)
                                            );
                                        } else {
                                            currentOption = currentQuestion;
                                        }
                                        if (currentOption) {
                                            const logicsCurrentOptionTo = logicsCurrentQuestionAllTo.find(
                                                v => (v.maeOption || v.maeSelect) === currentOption.uuid
                                            );
                                            if (logicsCurrentOptionTo) {
                                                scaleQuestionCollector.value = scaleQuestionCollector.value.concat(logicsCurrentOptionTo.atoOption);
                                            } else {
                                                const currentQuestionIndex = scaleQuestionListDisplay.value.findIndex(v => v === currentQuestion);
                                                scaleQuestionCollector.value = scaleQuestionCollector.value.concat(
                                                    scaleQuestionListDisplay.value[currentQuestionIndex + 1].uuid
                                                );
                                            }
                                        } else {
                                            const currentQuestionIndex = scaleQuestionListDisplay.value.findIndex(v => v === currentQuestion);
                                            scaleQuestionCollector.value = scaleQuestionCollector.value.concat(
                                                scaleQuestionListDisplay.value[currentQuestionIndex + 1].uuid
                                            );
                                        }
                                    }}
                                >
                                    下一步
                                </GupoButton>
                            )}
                        </>
                    )}
                </div>
            </>
        );
    },
});
