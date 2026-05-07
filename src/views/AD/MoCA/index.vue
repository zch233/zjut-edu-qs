<script lang="tsx">
import { computed, defineComponent, onMounted, ref } from 'vue';
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast';
import type { Questionnaire } from '@src/views/AD/types';
import Questions from '@src/views/AD/MoCA/Questions/index.vue';
import { getResult } from '@src/views/Questionnaire/server';
import { useRoute } from 'vue-router';
import PadHeader from '@src/components/PadHeader/index.vue';
import { submitQuestionnaire } from '@src/utils/questionnaire';
import { getDetail } from '@src/views/AD/server';
import { AD } from '@src/views/AD/utils';

export default defineComponent({
    name: 'MoCA',
    setup() {
        const code = AD.MoCA;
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
                (a, b) =>
                    a +
                    (b.options
                        ? b.options.reduce((aa, bb) => aa + (bb.input_value ? bb.score : 0), 0)
                        : b.options_group!.reduce((aa, bb) => aa + bb.options.reduce((aaa, bbb) => aaa + (bbb.input_value ? bbb.score : 0), 0), 0)),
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
            <section class='moca'>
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
                <div class={{ 'moca-main': true, result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1') }}>
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div key={questionIndex} class='moca-card'>
                            {question.title && <div class='moca-card-title'>{question.title}</div>}
                            <div class='moca-card-main'>
                                {question.descpt && <div class={{ 'moca-card-main-des': true, titlePadding: !!question.title }}>{question.descpt}</div>}
                                <div class='moca-card-main-items'>
                                    <Questions
                                        options={question.options}
                                        onUpdate:options={e => (question.options = e)}
                                        optionsGroup={question.options_group}
                                        onUpdate:optionsGroup={e => (question.options_group = e)}
                                        optionsGroupItems={question.items}
                                        hasScore={!question.uuid}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                    <div class='moca-card total'>
                        <div class='moca-card-main'>
                            <span class='label'>总分：</span>
                            <div class='score'>{total.value}</div>
                        </div>
                    </div>
                </div>
            </section>
        );
    },
});
</script>

<style lang="less" scoped>
.moca {
    min-height: 100vh;
    padding: 8px;
    font-size: @fontSizeFootnote;
    line-height: 1.2;
    background-color: #f2f5fd;

    &-main {
        &.result {
            pointer-events: none;
        }
    }

    &-card {
        position: relative;
        background-color: #fff;
        border: 1px solid #2f3280;

        &:not(:first-child) {
            border-top: none;
        }

        &:first-child &-main-items {
            :deep(.questions) {
                &-score {
                    position: relative;

                    &::before {
                        position: absolute;
                        top: 0;
                        width: 100%;
                        padding: 2px 0;
                        color: #fff;
                        text-align: center;
                        content: '得分';
                        background-color: #2f3280;
                    }
                }
            }
        }

        &-title {
            position: absolute;
            top: 0;
            left: 0;
            padding: 2px @space2;
            color: #fff;
            background-color: #2f3280;
        }

        &-main {
            display: flex;

            &-des {
                flex-shrink: 0;
                width: 24%;
                padding: @space1;
                font-size: calc(@fontSizeFootnote - 3px);
                border-right: 1px solid #2f3280;

                &.titlePadding {
                    padding-top: 2.6em;
                }
            }

            &-items {
                flex: 1;

                :deep(.questions) {
                    &:first-child &-score {
                        position: relative;
                    }
                }
            }
        }

        &.total .label {
            font-size: @fontSizeTips;
        }

        &.total .score {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: @fontSizeTips;
            font-weight: bold;
        }
    }
}

@media screen and (max-width: 420px) {
    .moca {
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

            &:first-child &-main-items {
                :deep(.questions) {
                    &-score {
                        &::before {
                            display: none;
                        }
                    }
                }
            }

            &-title {
                position: relative;
                padding: 0 @space2 6px;
                margin-bottom: @space3;
                color: @colorText1;
                background-color: #fff;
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

            &-main {
                flex-direction: column;

                &-des {
                    width: 100%;
                    font-size: @fontSizeContent;
                    border-right: none;

                    &.titlePadding {
                        padding-top: 0;
                    }
                }
            }

            &.total &-main {
                flex-direction: row;
                align-items: flex-end;
                width: 100%;
                padding: @space1 @space3 @space2;
                margin-top: @space2;
                line-height: 1.2;
                color: #006fff;
                background-color: #ebf4ff;
                border-radius: 6px;

                > .label {
                    font-size: @fontSizeSubTitle;
                }

                > .score {
                    flex: 1;
                    font-size: calc(@fontSizeHeadline + 4px);
                    text-align: center;
                    border-bottom: 1px solid #006fff;
                }
            }
        }
    }
}
</style>
