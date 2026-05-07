<script lang="tsx">
import { computed, defineComponent, onMounted, ref, toRaw } from 'vue';
import type { Questionnaire } from '@src/views/AD/types';
import Questions from '@src/views/AD/MMSE/Questions/index.vue';
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast';
import { getResult } from '@src/views/Questionnaire/server';
import { useRoute } from 'vue-router';
import PadHeader from '@src/components/PadHeader/index.vue';
import { submitQuestionnaire } from '@src/utils/questionnaire';
import { getDetail } from '@src/views/AD/server';
import { AD } from '@src/views/AD/utils';

export default defineComponent({
    name: 'MMSE',
    setup() {
        const code = AD.MMSE;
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
                (res, cur) => res + (cur.options?.reduce((a, b) => a + (Number(b.input_value) === 1 ? Number(b.score) : 0), 0) || 0),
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
            <section class='mmse'>
                <PadHeader
                    submitButtonVisible={!(route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'))}
                    title={questionnaire.value.title}
                    onSubmit={() => {
                        submitQuestionnaire({
                            code,
                            ...route.query,
                            questions: toRaw(questionnaire.value.questions),
                            wenjuan_total: total.value,
                            finishType: 'options',
                        });
                    }}
                />
                <ul class='mmse-header'>
                    {['评价项目', '正确', '错误', '得分'].map((item, index) => (
                        <li class={`mmse-header-item item${index + 1}`} key={item}>
                            {item}
                        </li>
                    ))}
                </ul>
                <div class={{ 'mmse-main': true, result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1') }}>
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div key={questionIndex} class='mmse-card'>
                            <div class='mmse-card-title'>{question.title}</div>
                            <div class='mmse-card-main'>
                                {question.options?.map((option, optionIndex) => (
                                    <Questions
                                        key={optionIndex}
                                        option={option}
                                        onUpdate:option={e => Object.assign(option, e)}
                                        index={`${questionIndex + 1}.${optionIndex + 1}`}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                    <div class='mmse-card total'>
                        <div class='mmse-card-title'>总计</div>
                        <div class='mmse-card-main'>
                            <span class='label'>得分：</span>
                            <div class='score'>{total.value}</div>
                        </div>
                    </div>
                </div>
                <div class='mmse-tips'>
                    如患者符合以下标准则进入正式调查 <br /> MMSE 文盲（未受教育）组≤19分；小学（受教育年限≤6年）组≤22分；中学或以上（受教育年限＞6年）组≤26分。
                </div>
            </section>
        );
    },
});
</script>

<style lang="less" scoped>
.mmse {
    --column-width: 10%;

    min-height: 100vh;
    padding: 8px;
    font-size: @fontSizeFootnote;
    line-height: 1.2;
    background-color: #f2f5fd;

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
            border-bottom: 1px solid @colorBorder;
        }

        &-main {
            :deep(.sketchpad) {
                &-main {
                    img {
                        height: 61px;
                    }
                }
            }
        }

        &.total &-main {
            display: flex;
            align-items: center;
            justify-content: center;
            width: var(--column-width);

            > .label {
                display: none;
            }
        }

        &.total &-title {
            flex: 1;
            border-right: 1px solid @colorBorder;
        }
    }

    &-tips {
        padding: @space2;
        margin-top: @space2;
        font-size: calc(@fontSizeFootnote - 2px);
        color: @colorText2;
        background-color: #fff;
        border-radius: 8px;
    }
}

@media screen and (max-width: 420px) {
    .mmse {
        position: relative;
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
                margin-bottom: @space3;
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

            &.total {
                display: block;
            }

            &.total &-main {
                width: 100%;
                padding: @space1 @space3 @space2;
                margin-top: @space2;
                line-height: 1.2;
                color: #006fff;
                background-color: #ebf4ff;
                border-radius: 6px;

                > .label {
                    display: block;
                }

                > .score {
                    flex: 1;
                    font-size: calc(@fontSizeHeadline + 4px);
                    text-align: center;
                    border-bottom: 1px solid #006fff;
                }
            }
        }

        &-tips {
            font-size: calc(@fontSizeContent - 2px);
        }
    }
}
</style>
