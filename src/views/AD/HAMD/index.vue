<script lang="tsx">
import { submitQuestionnaire } from '@src/utils/questionnaire';
import PadHeader from '@src/components/PadHeader/index.vue';
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast';
import { getDetail } from '@src/views/AD/server';
import { getResult } from '@src/views/Questionnaire/server';
import Questions from '@src/views/AD/HAMD/Questions/index.vue';
import type { Questionnaire } from '@src/views/AD/types';
import { AD } from '@src/views/AD/utils';

export default {
    name: 'HAMD',
    setup() {
        const code = AD.HAMD;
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
        const total = computed(() =>
            questionnaire.value.questions?.reduce(
                (a, b) => a + (b.options?.length ? Number(b.input_value || 0) : b.options_group!.reduce((aa, bb) => aa + Number(bb.input_value || 0), 0)),
                0
            )
        );
        onMounted(() => {
            if (routeQueryResultId.value) {
                getQuestionnaireAnswer();
            } else {
                getQuestionnaire();
            }
        });
        return () => (
            <section class='hamd'>
                <PadHeader
                    submitButtonVisible={!(route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'))}
                    title={questionnaire.value.title}
                    onSubmit={() => {
                        submitQuestionnaire({
                            code,
                            ...route.query,
                            questions: JSON.parse(JSON.stringify(questionnaire.value.questions)),
                            wenjuan_total: total.value,
                        });
                    }}
                />
                <div class='hamd-tips'>
                    评分标准：采用0~4级评分者，0 无 1 轻度 2 中度 3 重度 4 极重度。
                    <br />
                    采用0~2级评分者。0 无 1 轻度~中度 2 重度 9 不能肯定或该项对被评定者不适合（不计入总分）
                </div>
                <ul class='hamd-header'>
                    {['项目', '分值'].map((item, index) => (
                        <li class={`hamd-header-item item${index + 1}`} key={item}>
                            {item}
                        </li>
                    ))}
                </ul>
                <div class={{ 'hamd-main': true, result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1') }}>
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div key={questionIndex} class='hamd-card'>
                            <div class='hamd-card-title'>
                                <p>{question.title}</p>
                                {question.options_group && (
                                    <div class='group'>
                                        {question.items?.map(v => (
                                            <p key={v}>{v}</p>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div class='hamd-card-main'>
                                <Questions question={question} onUpdate:question={e => Object.assign(question, e)} />
                            </div>
                        </div>
                    ))}
                    <div class='hamd-card total'>
                        <div class='hamd-card-title'>
                            <p>总计</p>
                        </div>
                        <div class='hamd-card-main'>{total.value}</div>
                    </div>
                </div>
            </section>
        );
    },
};
</script>

<style scoped lang="less">
.hamd {
    min-height: 100vh;
    padding: 8px;
    font-size: @fontSizeFootnote;
    line-height: 1.2;
    background-color: #f2f5fd;
    @titleWidth: 11em;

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

    &-header {
        display: flex;
        background-color: #fff;
        border: 1px solid @colorBorder;
        border-bottom: none;

        &-item {
            padding: 4px;
            text-align: center;

            &.item1 {
                width: @titleWidth;
            }

            &.item2,
            &.item3,
            &.item4 {
                flex: 1;
            }

            &:not(:last-child) {
                border-right: 1px solid @colorBorder;
            }
        }
    }

    &-main {
        &.result {
            pointer-events: none;
        }
    }

    &-card {
        display: flex;
        background-color: #fff;
        border: 1px solid @colorBorder;

        &:not(:last-child) {
            border-bottom: none;
        }

        &-title {
            display: flex;
            align-items: center;
            width: @titleWidth;
            font-weight: bold;
            border-right: 1px solid @colorBorder;

            p {
                padding: 6px;
            }

            .group {
                flex: 1;
                border-left: 1px solid @colorBorder;

                p {
                    &:not(:last-child) {
                        border-bottom: 1px solid @colorBorder;
                    }
                }
            }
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
            align-items: center;
            justify-content: center;
        }
    }
}
</style>
