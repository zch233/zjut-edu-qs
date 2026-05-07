<script lang="tsx">
import { computed, defineComponent, onMounted, ref, toRaw } from 'vue';
import type { Questionnaire } from '@src/views/AD/types';
import Questions from '@src/views/AD/AIS/Questions/index.vue';
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast';
import { getResult } from '@src/views/Questionnaire/server';
import { useRoute } from 'vue-router';
import PadHeader from '@src/components/PadHeader/index.vue';
import { submitQuestionnaire } from '@src/utils/questionnaire';
import { getDetail } from '@src/views/AD/server';
import { AD } from '@src/views/AD/utils';

export default defineComponent({
    name: 'AIS',
    setup() {
        const code = AD.AIS;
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
            <section class='ais'>
                <PadHeader
                    submitButtonVisible={!(route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'))}
                    title={questionnaire.value.title}
                    onSubmit={() => {
                        submitQuestionnaire({ code, ...route.query, questions: toRaw(questionnaire.value.questions), wenjuan_total: total.value });
                    }}
                />
                <div class='ais-tips'>
                    本量表用于记录您对遇到过的睡眠障碍的自我评估。对于以下列出的问期，如果在过去1个月内每星期至少发生3次在您身上，就请您圈点相应的自我评估结果。(以下问题如果一周出现3次。就需要进行评测)
                </div>
                <div class={{ 'ais-main': true, result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1') }}>
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div key={questionIndex} class='ais-card'>
                            <div class='ais-card-title'>{question.title}</div>
                            <div class='ais-card-main'>
                                <Questions question={question} onUpdate:question={e => Object.assign(question, e)} />
                            </div>
                        </div>
                    ))}
                    <div class='ais-card total'>
                        <div class='ais-card-title'>总计</div>
                        <div class='ais-card-main'>{total.value}</div>
                    </div>
                </div>
                <div class='ais-tips'>总分小于4：无睡眠障碍；如果总分在6：可疑失眠；如果总分在6分以上：失眠</div>
            </section>
        );
    },
});
</script>

<style lang="less" scoped>
.ais {
    --column-width: 22%;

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

    &-main {
        &.result {
            pointer-events: none;
        }
    }

    &-card {
        background-color: #fff;
        border: 1px solid @colorBorder;

        &:not(:last-child) {
            border-bottom: none;
        }

        &.total {
            display: flex;
        }

        &-title {
            padding: 6px;
            font-weight: bold;
            border-right: 1px solid @colorBorder;
            border-bottom: 1px solid @colorBorder;
        }

        &.total &-main {
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: center;
        }

        &.total &-title {
            width: var(--column-width);
            border-right: 1px solid @colorBorder;
        }
    }
}

@media screen and (max-width: 420px) {
    .ais {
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
