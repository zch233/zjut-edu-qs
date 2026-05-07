<script lang="tsx">
import { submitQuestionnaire } from '@src/utils/questionnaire';
import PadHeader from '@src/components/PadHeader/index.vue';
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast';
import { getDetail } from '@src/views/AD/server';
import { getResult } from '@src/views/Questionnaire/server';
import Questions from '@src/views/AD/JKJY/Questions/index.vue';
import type { Questionnaire } from '@src/views/AD/types';
import { AD } from '@src/views/AD/utils';

export default {
    name: 'YCJY',
    setup() {
        const code = AD.YCJY;
        const route = useRoute();
        const questionnaire = ref<Partial<Questionnaire>>({});
        const routeQueryResultId = computed(() => route.query.result_id);

        const getQuestionnaire = async () => {
            showOverlayLoadingToast();
            const { data } = await getDetail({ code });
            questionnaire.value = data;
            if (questionnaire.value.title) {
                document.title = questionnaire.value.title;
            }
            closeToast();
        };
        const getQuestionnaireAnswer = async () => {
            showOverlayLoadingToast();
            const { data } = await getResult({ code, result_id: routeQueryResultId.value as string });
            questionnaire.value = { questions: data.result, title: data.wenjuan.title };
            if (questionnaire.value.title) {
                document.title = questionnaire.value.title;
            }
            closeToast();
            if (route.query.is_finished === '0') getQuestionnaire();
        };
        onMounted(() => {
            if (routeQueryResultId.value) {
                getQuestionnaireAnswer();
            } else {
                getQuestionnaire();
            }
        });
        return () => (
            <section class='ycjy'>
                <PadHeader
                    submitButtonVisible={!(route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'))}
                    title={questionnaire.value.title}
                    onSubmit={() => {
                        submitQuestionnaire({ code, ...route.query, questions: JSON.parse(JSON.stringify(questionnaire.value.questions)), is_completed: 1 });
                    }}
                />
                <div class='ycjy-tips'>
                    指导语：“还记得我刚才给您念了好几遍的那些词吗？请您尽可能多的回忆出来（2分钟回忆时间，用1、2、3等阿拉伯数字进行记录，同时记录插入数和重复数。同1物品多次插入算为1个插入。每次重复均为1次重复。但对插入物品的重复不计入重复。）”
                </div>
                <div class={{ 'ycjy-main': true, result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1') }}>
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div
                            key={questionIndex}
                            class={{
                                'ycjy-card': true,
                                row:
                                    questionIndex >=
                                    (questionnaire.value.questions!.findIndex(v => v.type === 'compute') || questionnaire.value.questions!.length),
                            }}
                        >
                            <div class='ycjy-card-title'>{question.title}</div>
                            {question.descpt && <div class='ycjy-card-des'>{question.descpt}</div>}
                            <div class='ycjy-card-main'>
                                {question.options?.map((option, optionIndex) => (
                                    <Questions
                                        key={optionIndex}
                                        option={option}
                                        onUpdate:option={e => Object.assign(option, e)}
                                        questions={questionnaire.value.questions!}
                                        questionIndex={questionIndex}
                                        optionIndex={optionIndex}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    },
};
</script>

<style scoped lang="less">
.ycjy {
    min-height: 100vh;
    padding: 8px;
    font-size: @fontSizeFootnote;
    line-height: 1.2;
    background-color: #f2f5fd;
    @titleWidth: 10em;

    &-tips {
        padding: @space2;
        margin-bottom: @space2;
        font-size: calc(@fontSizeFootnote - 2px);
        color: @colorText2;
        background-color: #fff;
        border-radius: 8px;
    }

    &-title {
        margin-bottom: @space2;
        font-size: @fontSizeTips;
    }

    &-main {
        display: flex;
        flex-wrap: wrap;
        background-color: #fff;

        &.result {
            pointer-events: none;
        }
    }

    &-card {
        display: flex;
        width: 50%;
        background-color: #fff;
        border: 1px solid @colorBorder;

        &.row {
            width: 100%;
        }

        &:nth-child(n + 3) {
            margin-top: -1px;
        }

        &:not(.row):nth-child(2n) {
            border-left: none;
        }

        &-title,
        &-des {
            width: @titleWidth;
            padding: 6px;
            font-weight: bold;
            text-align: center;
            border-right: 1px solid @colorBorder;
        }

        &-des {
            text-align: left;
        }

        &-tips {
            border-right: 1px solid @colorBorder;
        }

        &-tips,
        &-total {
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: center;
        }

        &-main {
            display: flex;
            flex: 1;
        }
    }
}
</style>
