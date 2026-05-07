<script lang="tsx">
import { submitQuestionnaire } from '@src/utils/questionnaire';
import PadHeader from '@src/components/PadHeader/index.vue';
import { computed, onMounted, ref, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { closeToast, showOverlayLoadingToast, showToast } from '@src/utils/toast';
import { getDetail } from '@src/views/AD/server';
import { getResult } from '@src/views/Questionnaire/server';
import Questions from '@src/views/AD/SZFH/Questions/index.vue';
import type { Questionnaire } from '@src/views/AD/types';
import TheLegend from '@src/views/AD/SZFH/components/TheLegend.vue';
import { AD } from '@src/views/AD/utils';
import { GupoButton } from '@src/components/UI';
import Sketchpad from '@src/components/Sketchpad/index.vue';
import { IconDoubleRightOutlined } from 'gupo-icons-vue3';
import { useCountDown } from '@src/views/AD/SZFH/hooks/useCountDown';

export default {
    name: 'SZFH',
    setup() {
        const code = AD.SZFH;
        const route = useRoute();
        const questionnaire = ref<Partial<Questionnaire>>({});
        const routeQueryResultId = computed(() => route.query.result_id);
        const currentIndex = ref(0);
        const $sketchpad = ref();
        const { CountDown, countDownStart, remaining } = useCountDown({
            onFinish: () => {
                $sketchpad.value.sketchpadSave();
                showToast({ message: '倒计时结束' });
            },
        });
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
            <section class='szfh'>
                <CountDown />
                <PadHeader
                    submitButtonVisible={!(route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'))}
                    title={questionnaire.value.title}
                    onSubmit={() => {
                        submitQuestionnaire({ code, ...route.query, questions: JSON.parse(JSON.stringify(questionnaire.value.questions)), is_completed: 1 });
                    }}
                />
                <div class='szfh-tips'>
                    <div class='tw-flex tw-justify-between tw-items-center'>
                        <div>
                            1. 在90秒内，以最快的速度，按顺序填写相应的符号，时间到停止。
                            <br />
                            2. 每正确填写一个符号记1分，倒转符号记0.5分，最高90分。
                        </div>
                        <div class={{ preventClick: remaining.value <= 0 }}>
                            <Sketchpad
                                ref={$sketchpad}
                                imageBg={questionnaire.value.questions?.[currentIndex.value]?.options?.[0].img}
                                onChange={e => (questionnaire.value.questions![currentIndex.value]!.options![0].upload_img = e)}
                                placeholderRender={() => (
                                    <GupoButton type='primary' disabled={remaining.value <= 0} size='mini' onClick={() => countDownStart()}>
                                        {currentIndex.value === 0 ? '开始答题' : '继续答题'}
                                    </GupoButton>
                                )}
                                appendOptions={[
                                    <button
                                        onClick={async () => {
                                            $sketchpad.value.sketchpadSave(true);
                                            await nextTick();
                                            $sketchpad.value.sketchpadClear();
                                            await nextTick();
                                            currentIndex.value += 1;
                                        }}
                                    >
                                        下一题
                                        <IconDoubleRightOutlined />
                                    </button>,
                                ]}
                                popupRender={() => (
                                    <div class='customPopupRender'>
                                        <TheLegend />
                                        {questionnaire.value.questions?.[currentIndex.value]?.title && (
                                            <div class='customPopupRender-question'>
                                                <label>当前题：</label>
                                                <p>{questionnaire.value.questions?.[currentIndex.value]?.title}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            />
                        </div>
                    </div>
                    <div class='szfh-tips-legend'>
                        <TheLegend />
                    </div>
                </div>
                <div
                    class={{
                        'szfh-main': true,
                        result: route.query.viewer || (!!routeQueryResultId.value && route.query.is_finished === '1'),
                        preventClick: remaining.value <= 0,
                    }}
                >
                    {questionnaire.value.questions?.map((question, questionIndex) => (
                        <div key={questionIndex} class={{ 'szfh-card': true, total: questionIndex + 1 === questionnaire.value.questions?.length }}>
                            <div class='szfh-card-title'>{question.title}</div>
                            <div class='szfh-card-main'>
                                {question.options?.map((option, optionIndex) => (
                                    <Questions
                                        key={optionIndex}
                                        option={option}
                                        onUpdate:option={e => Object.assign(option, e)}
                                        questionTitle={question.title}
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
.szfh {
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

        &-legend {
            padding: @space5 @space4 0;
        }
    }

    &-title {
        margin-bottom: @space2;
        font-size: @fontSizeTips;
    }

    &-main {
        display: flex;
        flex-wrap: wrap;
        background-color: #fff;
        border: 1px solid @colorBorder;
        border-top: none;

        &.result {
            pointer-events: none;
        }
    }

    &-card {
        display: flex;
        flex-direction: column;
        width: calc(100% / 15);
        margin-bottom: @space3;
        background-color: #fff;
        border: 1px solid @colorBorder;
        border-left: none;

        &.total {
            flex-direction: row;
            width: 100%;
            margin-bottom: 0;
            border-top: none;
            border-bottom: none;
            transform: translateY(calc(@space3 / 2 * -1));
        }

        &.total &-title {
            border-bottom: none;
        }

        &-title {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 6px;
            font-weight: bold;
            border-bottom: 1px solid @colorBorder;
        }

        &-main {
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: center;
        }
    }

    :deep(.customPopupRender) {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        padding: @space2;

        &-question {
            display: flex;
            align-items: center;
            margin-top: @space3;
            font-size: @fontSizeFootnote;
            color: @colorText2;

            > p {
                padding: 0.4em 1.4em;
                font-size: @fontSizeContent;
                font-weight: 500;
                color: #6f9946;
                background-color: #f2f2f2;
            }
        }
    }
}
</style>
