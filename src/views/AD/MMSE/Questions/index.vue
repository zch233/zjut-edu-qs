<script lang="tsx">
import { defineComponent } from 'vue';
// import { GupoField } from '@src/components/UI';
import Selector from '@src/components/Selector/index.vue';
import type { QuestionnaireQuestionOption } from '@src/views/AD/types';
import Sketchpad from '@src/components/Sketchpad/index.vue';

export default defineComponent({
    name: 'Questions',
    props: {
        option: {
            type: Object as PropType<QuestionnaireQuestionOption>,
            required: true,
        },
        index: String,
    },
    emits: ['update:option'],
    setup(props, context) {
        return () => (
            <div class='questions'>
                <div class='questions-item questions-title'>
                    {props.option.type === 'is_write' ? (
                        <Sketchpad
                            value={props.option.upload_img}
                            image={props.option.img}
                            imageBg={props.option.img}
                            showImageBg={false}
                            onChange={e => context.emit('update:option', { ...props.option, upload_img: e })}
                        />
                    ) : (
                        props.option.text
                    )}
                </div>
                <div class='questions-item questions-selector'>
                    <Selector
                        type='number'
                        split
                        value={props.option.input_value}
                        onChange={e => context.emit('update:option', { ...props.option, input_value: e })}
                    />
                </div>
                {
                    // <div class='questions-item questions-remark'>
                    //     <span class='label'>备注：</span>
                    //     <GupoField
                    //         placeholder='请输入'
                    //         modelValue={props.option.descpt}
                    //         onUpdate:modelValue={e => {
                    //             context.emit('update:option', { ...props.option, descpt: e });
                    //         }}
                    //     />
                    // </div>
                }
                <div class='questions-item questions-score'>
                    <span class='label'>得分：</span>
                    <div class='score'>{props.option.input_value ? props.option.score : 0}</div>
                </div>
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.questions {
    display: flex;

    &:not(:last-child) {
        border-bottom: 1px solid @colorBorder;
    }

    &-item {
        display: flex;
        align-items: center;
        padding: 4px;

        &:not(:last-child) {
            border-right: 1px solid @colorBorder;
        }
    }

    &-title {
        flex: 1;
    }

    &-remark {
        display: flex;
        align-items: center;
        width: 4em;

        :deep(.van-field) {
            padding: 0;
            font-size: @fontSizeFootnote;
            line-height: 1.4;
        }

        > .label {
            display: none;
        }
    }

    &-selector,
    &-remark,
    &-score {
        flex-shrink: 0;
        justify-content: center;
        width: var(--column-width);
    }

    &-selector {
        width: calc(var(--column-width) * 2);
        padding: 0;
    }

    &-score {
        display: flex;
        align-items: center;

        > .label {
            display: none;
        }
    }
}

@media screen and (max-width: 420px) {
    .questions {
        flex-direction: column;

        &:not(:last-child) {
            margin-bottom: @space6;
            border-bottom: none;
        }

        &-item {
            &:not(:last-child) {
                border-right: none;
            }
        }

        &-selector {
            align-self: flex-end;

            :deep(.selector) {
                margin-left: auto;
            }

            :deep(.selector.split .selector-item .content, .selector.single .selector-item .content) {
                width: 18px;
                height: 18px;
            }
        }

        &-remark {
            width: auto;

            .label {
                display: block;
                flex-shrink: 0;
                font-size: @fontSizeContent;
            }

            :deep(.van-field) {
                flex: 1;
                font-size: var(--van-cell-font-size);
                line-height: var(--van-cell-line-height);
                border-bottom: 1px solid @colorBorder;
            }
        }

        &-score {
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
}
</style>
