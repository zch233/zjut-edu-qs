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
    name: 'JKJY',
    setup() {
        const code = AD.JKJY;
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
            <section class='jkjy'>
                <PadHeader
                    submitButtonVisible={!(route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'))}
                    title={questionnaire.value.title}
                    onSubmit={() => {
                        submitQuestionnaire({ code, ...route.query, questions: JSON.parse(JSON.stringify(questionnaire.value.questions)), is_completed: 1 });
                    }}
                />
                <div class='jkjy-tips'>
                    如患者符合以下标准则进入正式调查 <br /> MMSE 文盲（未受教育）组≤19分；小学（受教育年限≤6年）组≤22分；中学或以上（受教育年限＞6年）组≤26分。
                </div>
                <ul class='jkjy-header'>
                    {['项目', '第一遍', '第二遍', '第三遍'].map((item, index) => (
                        <li class={`jkjy-header-item item${index + 1}`} key={item}>
                            {item}
                        </li>
                    ))}
                </ul>
                <div class={{ 'jkjy-main': true, result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1') }}>
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div key={questionIndex} class={{ 'jkjy-card': true, lastQuestion: questionIndex + 1 === questionnaire.value.questions?.length }}>
                            <div class='jkjy-card-title'>{question.title}</div>
                            <div class='jkjy-card-main'>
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
                    {!!questionnaire.value.questions?.length && (
                        <>
                            {[
                                { title: '正确的个数', tips: '3遍正确回忆总数', computeIndex: 15 },
                                { title: '插入数', tips: '3遍插入总数', computeIndex: 17 },
                                { title: '重复数', tips: '3遍重复回忆总数', computeIndex: 18 },
                            ].map((item, index) => (
                                <div key={index} class='jkjy-card statistic'>
                                    <div class='jkjy-card-title'>{item.title}</div>
                                    <div class='jkjy-card-tips'>{item.tips}</div>
                                    <div class='jkjy-card-total'>
                                        {questionnaire.value.questions?.[item.computeIndex]?.options?.reduce((a, b) => a + Number(b.input_value || 0), 0)}
                                    </div>
                                </div>
                            ))}
                            <div class='jkjy-card statistic'>
                                <div class='jkjy-card-title'>记忆策略</div>
                                <div class='jkjy-card-tips'>1. 有 ； 2. 无</div>
                                <div class='jkjy-card-total'>{questionnaire.value.questions?.[19]?.options?.find(item => item.input_value) ? 1 : 2}</div>
                            </div>
                        </>
                    )}
                </div>
            </section>
        );
    },
};
</script>

<style scoped lang="less">
.jkjy {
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

        &.lastQuestion {
            margin-bottom: 8px;
            border-bottom: 1px solid @colorBorder;
        }

        &-title {
            width: @titleWidth;
            padding: 6px;
            font-weight: bold;
            text-align: center;
            border-right: 1px solid @colorBorder;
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
