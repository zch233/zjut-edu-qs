<script lang="tsx">
import { computed, defineComponent } from 'vue';
import type { QuestionnaireQuestion } from '@src/views/AD/types';
import { QuestionnaireQuestionOption, QuestionnaireQuestionOptionsGroup } from '@src/views/AD/types';
import Selector from '@src/components/Selector/index.vue';

export default defineComponent({
    name: 'Questions',
    props: {
        question: {
            type: Object as PropType<QuestionnaireQuestion>,
            required: true,
        },
    },
    emits: ['update:question', 'update:optionsGroup'],
    setup(props, context) {
        const optionsGroup = computed(() => props.question.options_group || []);
        return () => (
            <div class='questions'>
                {
                    // 将 options 和 optionsGroup 处理成统一格式，方便遍历
                    optionsGroup.value
                        .concat(optionsGroup.value.length ? [] : [{ title: 'options', options: props.question.options || [] }])
                        .map((optionsGroupItem, optionsGroupIndex) => (
                            <div key={optionsGroupItem.title} class='questions-item optionsSelectors'>
                                {optionsGroupItem.options.map(item => (
                                    <Selector
                                        class={{ placeholderDom: item.type === 'placeholder' }}
                                        key={item.score}
                                        single
                                        score={item.score}
                                        type='number'
                                        value={optionsGroup.value.length ? optionsGroupItem.input_value : props.question.input_value}
                                        onChange={e => {
                                            context.emit(
                                                'update:question',
                                                optionsGroup.value.length
                                                    ? {
                                                          ...props.question,
                                                          options_group: optionsGroup.value
                                                              .slice(0, optionsGroupIndex)
                                                              .concat([{ ...optionsGroupItem, input_value: e }])
                                                              .concat(optionsGroup.value.slice(optionsGroupIndex + 1)),
                                                      }
                                                    : { ...props.question, input_value: e }
                                            );
                                        }}
                                    />
                                ))}
                            </div>
                        ))
                }
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.questions {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 100%;

    &:not(:last-child) {
        border-right: 1px solid @colorBorder;
    }

    &-item {
        display: flex;
        align-items: center;
        padding: 4px;

        &.optionsSelectors {
            width: 100%;
            height: 100%;
            padding: 0;

            .selector {
                flex: 1;
                height: 100%;

                &:not(:last-child) {
                    border-right: 1px solid @colorBorder;
                }
            }

            &:not(:last-child) .selector {
                border-bottom: 1px solid @colorBorder;
            }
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
    }
}
</style>
