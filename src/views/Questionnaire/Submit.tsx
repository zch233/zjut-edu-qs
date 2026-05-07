import { defineComponent, provide, toRefs } from 'vue';
import './style.less';
import ScaleQuestionnaire from '@src/views/Questionnaire/ScaleQuestionnaire';
import NormalQuestionnaire from '@src/views/Questionnaire/NormalQuestionnaire';
import { useQuestionnaire } from '@src/views/Questionnaire/utils';
import { AD } from '@src/views/AD/utils';
import { GupoEmpty } from '@src/components/UI';
import loadingSvg from '@src/assets/svg/loading.svg';

export default defineComponent({
    name: 'QuestionnaireSubmit',
    beforeRouteEnter(to, from, next) {
        // 如果是 AD 量表，则跳到对应页面
        const { label, ...rest } = AD;
        if (Object.values(rest).includes(to.query.code as string)) {
            return next({ name: Object.keys(rest)[Object.values(rest).findIndex(v => v === (to.query.code as string))], query: to.query });
        }
        next();
    },
    setup() {
        const { pageMode, pageStatus, QuestionItem, questionnaire, setAnswer, submitQuestionnaire, checkQuestionRequired, submitQuestionnaireTemporarily } =
            useQuestionnaire();
        provide('questionnaire', {
            ...toRefs(questionnaire),
            pageMode,
            setAnswer,
            QuestionItem,
        });

        return () =>
            pageStatus.error ? (
                <GupoEmpty class={'pageStatus'} image={'error'} description='内容不存在' />
            ) : pageStatus.loading ? (
                <GupoEmpty class={'pageStatus statusLoading'} image-size={80} image={loadingSvg} />
            ) : (
                <section class={{ questionnaireSubmit: true, disabled: (pageMode.value.isResult && pageMode.value.isFinish) || pageMode.value.isViewer }}>
                    {questionnaire.logics.length && !pageMode.value.isResult && !pageMode.value.isViewer && questionnaire.info.type !== 'spread' ? (
                        <ScaleQuestionnaire onSubmit={() => submitQuestionnaire()} />
                    ) : (
                        <NormalQuestionnaire
                            onSubmitTemporarily={() => {
                                submitQuestionnaireTemporarily();
                            }}
                            onSubmit={() => {
                                checkQuestionRequired(questionnaire);
                                submitQuestionnaire();
                            }}
                        />
                    )}
                </section>
            );
    },
});
