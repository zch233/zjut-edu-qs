<script lang="tsx">
import { computed, defineComponent, onMounted, ref, toRaw } from 'vue';
import type { Questionnaire } from '@src/views/AD/types';
import Questions from '@src/views/AD/GDS/Questions/index.vue';
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast';
import { getResult } from '@src/views/Questionnaire/server';
import { useRoute } from 'vue-router';
import PadHeader from '@src/components/PadHeader/index.vue';
import { submitQuestionnaire } from '@src/utils/questionnaire';
import { getDetail } from '@src/views/AD/server';
import { AD } from '@src/views/AD/utils';

export default defineComponent({
    name: 'GDS',
    setup() {
        const code = AD.GDS;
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
        const total = computed(() => questionnaire.value.questions?.reduce((res, cur) => res + Number(cur.input_value || 0), 0));
        onMounted(() => {
            if (routeQueryResultId.value) {
                getQuestionnaireAnswer();
            } else {
                getQuestionnaire();
            }
        });
        return () => (
            <section class='gds'>
                <PadHeader
                    submitButtonVisible={!(route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'))}
                    title={questionnaire.value.title}
                    onSubmit={() => {
                        submitQuestionnaire({ code, ...route.query, questions: toRaw(questionnaire.value.questions), wenjuan_total: total.value });
                    }}
                />
                <div class='gds-tips'>说明：选择最切合您最近一周来感受的答案。</div>
                <ul class='gds-header'>
                    {['问题', '是', '否'].map((item, index) => (
                        <li class={`gds-header-item item${index + 1}`} key={item}>
                            {item}
                        </li>
                    ))}
                </ul>
                <div class={{ 'gds-main': true, result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1') }}>
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div key={questionIndex} class='gds-card'>
                            <div class='gds-card-title'>{question.title}</div>
                            <div class='gds-card-main'>
                                <Questions question={question} onUpdate:question={e => Object.assign(question, e)} />
                            </div>
                        </div>
                    ))}
                    <div class='gds-card total'>
                        <div class='gds-card-title'>总计</div>
                        <div class='gds-card-main'>{total.value}</div>
                    </div>
                </div>
                <div class='gds-tips'>
                    说明:30个条目中的10条用反序计分(回答“否”表示抑郁存在)，20条用正序计(回答“是”表示抑郁存在)。每项表示抑郁的回答得1分。一般地讲，在最高分30分中，得:
                    0-10 分可视为正常范围，即无抑郁症: 11-20分显示轻度抑郁: 21-30分为中重度抑郁。
                </div>
            </section>
        );
    },
});
</script>

<style lang="less" scoped>
.gds {
    --column-width: 10%;

    min-height: 100vh;
    padding: 8px;
    font-size: @fontSizeFootnote;
    line-height: 1.2;
    background-color: #f2f5fd;

    &-tips {
        padding: @space2;
        margin-bottom: @space2;
        font-size: calc(@fontSizeFootnote - 2px);
        color: @colorText2;
        background-color: #fff;
        border-radius: 8px;

        &:last-child {
            margin-top: @space2;
        }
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
                flex: 1;
            }

            &.item2,
            &.item3,
            &.item4,
            &.item5 {
                width: var(--column-width);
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

        &.total {
            display: flex;
        }

        &-title {
            flex: 1;
            padding: 6px;
            font-weight: bold;
            border-right: 1px solid @colorBorder;
        }

        &-main {
            width: calc(var(--column-width) * 2);
        }

        &.total &-main {
            display: flex;
            align-items: center;
            justify-content: center;
        }

        &.total &-title {
            flex: 1;
            border-right: 1px solid @colorBorder;
        }
    }
}

@media screen and (max-width: 420px) {
    .gds {
        position: relative;
        display: block;
        padding: 14px;
        font-size: @fontSizeSubTitle;
        background-image: url('../../../assets/mmse/header.png');
        background-repeat: no-repeat;
        background-size: contain;
        @gap: 40px;
        @gapFont: 32px;

        &::before,
        &::after {
            position: absolute;
            left: 50%;
            z-index: 0;
            height: 90px;
            content: '';
            background-color: #b2b8ed;
            border-radius: 30px;
            opacity: 0.6;
            transform: translateX(-50%);
        }

        &::after {
            top: calc(@gap + @gapFont + 14px - 9px);
            width: 90%;
        }

        &::before {
            top: calc(@gap + @gapFont + 14px - 9px - 10px);
            width: 85%;
        }

        &-title {
            margin-bottom: 0;
            font-size: @gapFont;
            font-weight: bold;
            line-height: 1;
            color: #fff;
        }

        &-header {
            display: none;
        }

        &-card {
            padding: 14px;
            background-color: #fff;
            border: none;
            border-radius: 15px;

            &:first-child {
                position: relative;
                z-index: 1;
                margin-top: @gap;
                border-radius: 30px 30px 15px 15px;
            }

            &:not(:last-child) {
                margin-bottom: @space4;
            }

            &-title {
                position: relative;
                padding: 0 @space2 6px;
                margin-bottom: @space4;
                border: none;
                border-bottom: 2px solid #daddf7;

                &::after {
                    position: absolute;
                    bottom: -2px;
                    left: 0;
                    width: 50%;
                    height: 2px;
                    content: '';
                    background-color: #505dd6;
                }
            }
        }

        &-tips {
            font-size: calc(@fontSizeContent - 2px);
        }
    }
}
</style>
