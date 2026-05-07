<script lang="tsx">
import { defineComponent } from 'vue';
import type { GupoFieldType } from '@src/components/UI';
import { GupoField } from '@src/components/UI';
import type { QuestionnaireQuestionOption } from '@src/views/AD/types';

export default defineComponent({
    name: 'FieldItem',
    props: {
        option: {
            type: Object as PropType<QuestionnaireQuestionOption>,
            required: true,
        },
    },
    emits: ['update:option'],
    setup(props, context) {
        return () => (
            <div class='fieldItem'>
                <GupoField
                    modelValue={props.option.input_value}
                    onUpdate:modelValue={e => context.emit('update:option', { ...props.option, input_value: e })}
                    placeholder='请输入'
                    type={(props.option.type as GupoFieldType) || 'text'}
                />
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.fieldItem {
    :deep(.van-field) {
        padding: 0;
        font-size: @fontSizeFootnote;
        line-height: 1.2;

        input {
            text-align: center;
        }
    }
}
</style>
