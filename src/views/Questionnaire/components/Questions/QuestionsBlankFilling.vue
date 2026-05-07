<script lang="tsx">
import { GupoField } from '@src/components/UI';
import { computed, defineComponent } from 'vue';
import type { PropType } from 'vue';
import type { FieldType } from 'vant';

export default defineComponent({
    name: 'QuestionsBlankFilling',
    components: { GupoField },
    emits: ['change'],
    props: {
        questionUuid: String,
        answer: String,
        validate: String as PropType<FieldType>,
    },
    setup(props, context) {
        const answer = computed(() => props.answer?.toString() || '');
        const validateConfig = computed(() => {
            let config: Record<PropertyKey, any> = {};
            try {
                config = JSON.parse(props.validate || '{}').config;
            } catch (error) {
                config = {
                    type: props.validate,
                };
            }
            return config;
        });
        const handleOptionUpdate = (newValue: string) => {
            context.emit(
                'change',
                props.questionUuid,
                validateConfig.value?.regexp ? newValue.match(new RegExp(validateConfig.value.regexp, 'g'))?.join('') : newValue
            );
        };
        return () => (
            <section class='questionsWrapper questionsBlankFilling noFieldLabel'>
                <GupoField
                    type='text'
                    modelValue={answer.value}
                    onUpdate:modelValue={event => handleOptionUpdate(event)}
                    placeholder='请输入'
                    showWordLimit
                    {...validateConfig.value}
                />
            </section>
        );
    },
});
</script>

<style scoped lang="less">
.questionsBlankFilling {
    :deep(.van-cell) {
        padding: @space5 0 @space3;

        .van-field__control {
            font-size: @fontSizeContent;
            border-bottom: 1px solid @colorBorder;
        }
    }
}
</style>
