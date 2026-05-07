<script lang="tsx">
import { defineComponent } from 'vue';
import Selector from '@src/components/Selector/index.vue';
import CalculateItem from '@src/views/AD/JKJY/Questions/CalculateItem.vue';
import FieldItem from '@src/views/AD/JKJY/Questions/FieldItem.vue';
import type { QuestionnaireQuestion, QuestionnaireQuestionOption } from '@src/views/AD/types';

export default defineComponent({
    name: 'Questions',
    props: {
        option: {
            type: Object as PropType<QuestionnaireQuestionOption>,
            required: true,
        },
        questions: {
            type: Array as PropType<QuestionnaireQuestion[]>,
            required: true,
        },
        questionIndex: {
            type: Number,
            required: true,
        },
        optionIndex: {
            type: Number,
            required: true,
        },
    },
    emits: ['update:option'],
    setup(props, context) {
        return () => (
            <div class='questions'>
                {props.option.type === 'cross' ? (
                    <div class='questions-item questions-selector'>
                        <Selector
                            single
                            type='number'
                            value={props.option.input_value}
                            onChange={e => context.emit('update:option', { ...props.option, input_value: e })}
                        />
                    </div>
                ) : props.option.type === 'digit' || props.option.type === 'text' ? (
                    <div class='questions-item questions-field'>
                        <FieldItem option={props.option} onUpdate:option={e => context.emit('update:option', e)} />
                    </div>
                ) : props.option.type === 'compute' ? (
                    <div class='questions-item questions-calculate'>
                        <CalculateItem
                            option={props.option}
                            onUpdate:option={e => context.emit('update:option', e)}
                            questions={props.questions}
                            questionIndex={props.questionIndex}
                            optionIndex={props.optionIndex}
                        />
                    </div>
                ) : (
                    <span>未知类型</span>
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

    &:not(:last-child) {
        border-right: 1px solid @colorBorder;
    }

    &-item {
        display: flex;
        align-items: center;
        padding: 4px;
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
    }
}
</style>
