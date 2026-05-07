<script lang="tsx">
import { GupoField } from '@src/components/UI';
import { computed, defineComponent } from 'vue';

export default defineComponent({
    name: 'QuestionsBriefAnswer',
    components: { GupoField },
    emits: ['change'],
    props: {
        questionUuid: String,
        answer: String,
    },
    setup(props, context) {
        const answer = computed(() => props.answer?.toString() || '');
        const handleOptionUpdate = (newValue: string) => {
            context.emit('change', props.questionUuid, newValue);
        };
        return () => (
            <section class='questionsWrapper questionsBriefAnswer'>
                <GupoField
                    modelValue={answer.value}
                    onUpdate:modelValue={event => handleOptionUpdate(event)}
                    rows='6'
                    type='textarea'
                    maxlength='500'
                    placeholder='请输入'
                    show-word-limit
                />
            </section>
        );
    },
});
</script>

<style scoped lang="less">
.questionsBriefAnswer {
    padding: @space5 0;

    :deep(.van-cell) {
        padding: 10px 10px @space1;
        border: 1px solid @colorBorder;

        .van-field__control {
            font-size: @fontSizeContent;
            line-height: 1.3;
        }
    }
}
</style>
