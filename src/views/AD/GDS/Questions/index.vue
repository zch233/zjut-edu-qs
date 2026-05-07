<script lang="tsx">
import { defineComponent } from 'vue';
import Selector from '@src/components/Selector/index.vue';
import type { QuestionnaireQuestion } from '@src/views/AD/types';

export default defineComponent({
    name: 'Questions',
    props: {
        question: {
            type: Object as PropType<QuestionnaireQuestion>,
            required: true,
        },
    },
    emits: ['update:question'],
    setup(props, context) {
        return () => (
            <div class='questions'>
                <div class='questions-item questions-selector'>
                    <Selector
                        score={props.question.options?.map(v => v.score)}
                        type='number'
                        split
                        value={props.question.input_value}
                        onChange={e => context.emit('update:question', { ...props.question, input_value: e })}
                    />
                </div>
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.questions {
    height: 100%;

    &:not(:last-child) {
        border-bottom: 1px solid @colorBorder;
    }

    &-item {
        display: flex;
        align-items: center;

        &:not(:last-child) {
            border-right: 1px solid @colorBorder;
        }
    }

    &-title {
        flex: 1;
    }

    &-selector {
        flex-shrink: 0;
        justify-content: center;
        height: 100%;

        :deep(.selector) {
            &-item:first-child {
                border-right: 1px solid @colorBorder;
            }

            &.split .selector-item:not(:first-child),
            &.single .selector-item:not(:first-child) {
                margin-left: 1px;
                border: none;
            }
        }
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
        display: block;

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
            :deep(.selector) {
                margin-left: auto;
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
            padding: @space1 @space3 @space2;
            margin-top: @space1;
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
