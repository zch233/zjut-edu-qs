<script lang="tsx">
import { defineComponent, watch } from 'vue';
import type { QuestionnaireQuestion, QuestionnaireQuestionOption } from '@src/views/AD/types';

export default defineComponent({
    name: 'CalculateItem',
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
        watch(
            () => props.questions,
            () => {
                context.emit('update:option', {
                    ...props.option,
                    input_value: props.questions
                        .slice(0, props.questionIndex)
                        .map(v => v.options![props.optionIndex])
                        .reduce((a, b) => a + Number(b.input_value || 0), 0),
                });
            },
            { immediate: true, deep: true }
        );
        return () => <div class='calculateItem'>{props.option.input_value}</div>;
    },
});
</script>

<style lang="less" scoped></style>
