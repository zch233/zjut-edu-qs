import { defineComponent, onMounted, ref } from 'vue';
import { GupoButton } from '@src/components/UI';
import './styles.less';
import PageFooter from '@src/components/PageFooter/index.vue';
import { getResult } from '@src/views/Questionnaire/server';
import { useRoute, useRouter } from 'vue-router';
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast';
import type { QuestionnaireResult } from '@src/views/Questionnaire/types';
import { sendMessage } from '@src/utils/questionnaire';

export default defineComponent({
    name: 'QuestionnaireResult',
    setup() {
        const route = useRoute();
        const router = useRouter();
        const result = ref<Partial<QuestionnaireResult>>({});
        const getQuestionnaireResult = async () => {
            showOverlayLoadingToast();
            const { data } = await getResult(route.query as any);
            result.value = data;
            closeToast();
            sendMessage('result', data);
        };
        onMounted(() => {
            getQuestionnaireResult();
        });
        return () => (
            <section class={'questionnaireResult'}>
                <p class='questionnaireResult-title'>{result.value.wenjuan?.title}</p>
                <div class='questionnaireResult-card'>
                    <div class='questionnaireResult-card-item'>
                        <label>完成时间</label>
                        <p>{result.value.wenjuan?.finished_at}</p>
                    </div>
                    {route.query.hideScore !== '1' && (
                        <div class='questionnaireResult-card-item'>
                            <label>得分</label>
                            <p>{result.value.evaluation?.score || 0}分</p>
                        </div>
                    )}
                    {route.query.hideTotalScore !== '1' && (
                        <div class='questionnaireResult-card-item'>
                            <label>问卷总分</label>
                            <p>{result.value.wenjuan?.total || 0}分</p>
                        </div>
                    )}
                    <div class='questionnaireResult-card-item'>
                        <label>评估结果</label>
                        <p>{result.value.evaluation?.eval_result || '暂无'}</p>
                    </div>
                </div>
                <p class='questionnaireResult-title'>评估分析</p>
                <p>{result.value.evaluation?.eval_descpt || '暂无'}</p>
                {!route.query.hiddenButtonDetail && (
                    <PageFooter>
                        <div class='questionnaireResult-footer'>
                            <GupoButton round block type='primary' onClick={() => router.push({ name: 'QuestionnaireSubmit', query: route.query })}>
                                问卷详情
                            </GupoButton>
                        </div>
                    </PageFooter>
                )}
            </section>
        );
    },
});
