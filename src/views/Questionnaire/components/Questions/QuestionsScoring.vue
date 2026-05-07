<script lang="tsx">
import { GupoSlider } from '@src/components/UI';
import { computed, defineComponent } from 'vue';

export default defineComponent({
    name: 'QuestionsScoring',
    emits: ['change'],
    props: {
        questionUuid: String,
        answer: Number,
        score: {
            type: Number,
            required: true,
        },
    },
    setup(props, context) {
        const answer = computed(() => props.answer || 0);
        const handleOptionUpdate = (newValue: number) => {
            context.emit('change', props.questionUuid, (newValue * props.score) / 100);
        };
        return () => (
            <section class='questionsWrapper questionsScoring'>
                <GupoSlider modelValue={answer.value} onUpdate:modelValue={event => handleOptionUpdate(event)} step={100 / props.score} bar-height='8px' />
                <div class='questionsScoring-numberWrapper'>
                    <div class='questionsScoring-number'>
                        {[...Array(props.score + 1)].map((_, index) => (
                            <p key={index}>{index}</p>
                        ))}
                    </div>
                </div>
            </section>
        );
    },
});
</script>

<style scoped lang="less">
.questionsScoring {
    padding: @space6 @space3;

    &-number {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: @space5 0 0;
        transform: translateX(-5px);

        > p {
            flex: 1;
            font-size: @fontSizeContent;

            &:last-child {
                position: absolute;
                right: -10px;
            }
        }
    }
}
</style>
