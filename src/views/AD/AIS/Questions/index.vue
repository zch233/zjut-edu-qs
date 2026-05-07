<script lang="tsx">
import { defineComponent } from 'vue';
import type { QuestionnaireQuestion } from '@src/views/AD/types';
import Selector from '@src/components/Selector/index.vue';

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
                <div class='questions-item selectors'>
                    {(props.question.options || []).map(item => (
                        <Selector
                            class={{ placeholderDom: item.type === 'placeholder' }}
                            key={item.score}
                            single
                            score={[{ value: item.score, text: item.text }]}
                            type='number'
                            value={props.question.input_value}
                            onChange={e => context.emit('update:question', { ...props.question, input_value: e })}
                        />
                    ))}
                </div>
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
    height: 100%;

    &:not(:last-child) {
        border-right: 1px solid @colorBorder;
    }

    &-item {
        display: flex;
        align-items: center;
        padding: 4px;

        &.selectors {
            width: 100%;
            height: 100%;
            padding: 0;

            .selector {
                flex: 1;
                height: 100%;
                padding: 3px 0;

                &:not(:last-child) {
                    flex: none;
                    width: var(--column-width);
                    border-right: 1px solid @colorBorder;
                }

                :deep(.selector-item) {
                    justify-content: flex-start;
                    padding-left: 6px;
                }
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
