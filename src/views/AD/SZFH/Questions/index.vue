<script lang="tsx">
import { defineComponent } from 'vue';
import type { QuestionnaireQuestionOption } from '@src/views/AD/types';
import Sketchpad from '@src/components/Sketchpad/index.vue';
import { IconEditOutlined } from 'gupo-icons-vue3';
import TheLegend from '@src/views/AD/SZFH/components/TheLegend.vue';
import { GupoField } from '@src/components/UI';

export default defineComponent({
    name: 'Questions',
    props: {
        option: {
            type: Object as PropType<QuestionnaireQuestionOption>,
            required: true,
        },
        questionTitle: String,
    },
    emits: ['update:option'],
    setup(props, context) {
        return () => (
            <div class='questions'>
                {props.option.type === 'digit' ? (
                    <div class='questions-fieldItem'>
                        <GupoField
                            type='digit'
                            placeholder='请填写总分'
                            modelValue={props.option.input_value}
                            onUpdate:modelValue={e => context.emit('update:option', { ...props.option, input_value: e })}
                        />
                    </div>
                ) : (
                    <div class='questions-Sketchpad'>
                        <Sketchpad
                            imageBg={props.option.img}
                            value={props.option.upload_img}
                            onChange={e => context.emit('update:option', { ...props.option, upload_img: e })}
                            placeholderRender={() => <IconEditOutlined />}
                            popupRender={() => (
                                <div class='customPopupRender'>
                                    <TheLegend />
                                    {props.questionTitle && (
                                        <div class='customPopupRender-question'>
                                            <label>当前题：</label>
                                            <p>{props.questionTitle}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        />
                    </div>
                )}
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.questions {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;

    &-fieldItem {
        :deep(.van-field) {
            padding: 0;
            font-size: @fontSizeFootnote;

            input {
                text-align: center;
            }
        }
    }

    :deep(.sketchpad-main-placeholder) {
        color: @colorText3;
        background-color: #fff;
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

@media screen and (max-width: 420px) {
    .questions {
        display: block;
    }
}
</style>
