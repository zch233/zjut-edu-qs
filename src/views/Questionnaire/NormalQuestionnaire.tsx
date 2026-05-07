import type { Ref } from 'vue';
import { computed, defineComponent, inject, ref, toRaw } from 'vue';
import { GupoButton, GupoTab, GupoTabs } from '@src/components/UI';
import { QuestionnaireHeader } from '@src/views/Questionnaire/components/QuestionnaireHeader';
import type { PageMode, QuestionItemType, QuestionnaireData } from '@src/views/Questionnaire/utils';
import type { QuestionnaireQuestion, QuestionnaireResult, QuestionnaireResultResult } from '@src/views/Questionnaire/types';
import { useRoute } from 'vue-router';

export default defineComponent({
    name: 'NormalQuestionnaire',
    emits: ['submit', 'submitTemporarily'],
    setup(props, context) {
        const route = useRoute();
        const { QuestionItem, info, list, logics, answerOrigin, pageMode } = inject('questionnaire') as {
            QuestionItem: QuestionItemType;
            info: Ref<QuestionnaireData['info']>;
            list: Ref<QuestionnaireData['list']>;
            logics: Ref<QuestionnaireData['logics']>;
            answerOrigin: Ref<QuestionnaireResult['result']>;
            pageMode: Ref<PageMode>;
        };
        const questionItems = ref([]);
        const listData = ref((pageMode.value.isResult ? answerOrigin.value : list.value.filter(v => !v.is_hidden)).map(v => ({ ...v, display: true })));

        const isTabList = computed(() => !!listData.value.filter((v: QuestionnaireResultResult | QuestionnaireQuestion) => v.type === 'tab').length);

        const displayList = computed(() =>
            isTabList.value
                ? listData.value.reduce(
                      (result, item) =>
                          item.type === 'tab' ? [...result, [item]] : [...(result.slice(0, -1) || []), [...(result.slice(-1)?.[0] || []), item]],
                      []
                  )
                : listData.value
        );

        return () => (
            <>
                {route.query.noHeader !== '1' && <QuestionnaireHeader title={info.value.title} descpt={info.value.descpt} />}
                <div class='questionnaireSubmit-main'>
                    {isTabList.value ? (
                        <GupoTabs scrollspy={true} sticky={true}>
                            {displayList.value.map((tab, tabIndex) => {
                                return (
                                    <GupoTab key={tab[0].uuid} title={tab[0].title}>
                                        {tab
                                            .filter(v => v.type !== 'tab')
                                            .map((item, index) => (
                                                <QuestionItem
                                                    {...item}
                                                    index={
                                                        displayList.value
                                                            .slice(0, tabIndex)
                                                            .reduce((a, b) => a.concat(b), [])
                                                            .filter(v => v.type !== 'tab').length + index
                                                    }
                                                    key={item.uuid}
                                                />
                                            ))}
                                    </GupoTab>
                                );
                            })}
                        </GupoTabs>
                    ) : (
                        displayList.value
                            .filter(v => v.display)
                            .map((item, index) => (
                                <QuestionItem
                                    {...item}
                                    index={index}
                                    key={item.uuid}
                                    ref={e => questionItems.value.push(e)}
                                    onChange={(questionUuid, checkedResult) => {
                                        if (['checkbox', 'radio'].includes(displayList.value.find(v => v.uuid === questionUuid)?.type) && logics.value.length) {
                                            // maeSelect 就是当前的 question uuid // 拿到当前 question 所有关于 next 的逻辑
                                            const logicsCurrentQuestionAllNext = logics.value.filter(
                                                v => v.maeSelect === questionUuid && v.atoOperation === 'next'
                                            );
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
                                            listData.value = toRaw(listData.value).map(v => {
                                                logicsCurrentQuestionAllNext.map(v => v.atoOption).includes(v.uuid) && (v.display = true); // 先恢复本题相关所有的逻辑
                                                logicsCurrentOptionSiblingNext.map(v => v.atoOption).includes(v.uuid) && (v.display = false); // 再隐藏除该选项外的逻辑
                                                logicsCurrentQuestionCurrentNext.map(v => v.atoOption).includes(v.uuid) && (v.display = true);
                                                return v;
                                            });
                                            const logicsCurrentQuestionAllTo = logics.value.filter(
                                                v => v.maeSelect === questionUuid && v.atoOperation === 'to'
                                            );
                                            const logicsCurrentQuestionCurrentTo = logicsCurrentQuestionAllTo.filter(v =>
                                                []
                                                    .concat(checkedResult)
                                                    .map(v => v.uuid)
                                                    .includes(v.maeOption)
                                            );
                                            const needScrollLogics = logicsCurrentQuestionCurrentTo[logicsCurrentQuestionCurrentTo.length - 1];
                                            if (needScrollLogics) {
                                                questionItems.value[
                                                    displayList.value.filter(v => v.display).findIndex(v => v.uuid === needScrollLogics.atoOption)
                                                ]?.scrollIntoView({ behavior: 'smooth' });
                                            }
                                        }
                                    }}
                                />
                            ))
                    )}
                </div>
                {!((pageMode.value.isResult && pageMode.value.isFinish) || pageMode.value.isViewer) && (
                    <div class='questionnaireSubmit-footer'>
                        {Number(info.value.is_tentative) === 1 && Number(route.query.hideTemporaryButton) !== 1 && (
                            <GupoButton plain type='primary' block onClick={() => context.emit('submitTemporarily')}>
                                暂存
                            </GupoButton>
                        )}
                        <GupoButton type='primary' block onClick={() => context.emit('submit')}>
                            {route.query.startButtonText ? decodeURIComponent(route.query.startButtonText as string) : '提交'}
                        </GupoButton>
                    </div>
                )}
            </>
        );
    },
});
