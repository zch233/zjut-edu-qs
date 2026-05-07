<script lang="tsx">
import { GupoTimePicker, GupoField, GupoPopup } from '@src/components/UI';
import { computed, defineComponent, reactive } from 'vue';

export default defineComponent({
    name: 'QuestionsDateTime',
    components: { GupoField },
    emits: ['change'],
    props: {
        questionUuid: String,
        answer: String,
    },
    setup(props, context) {
        const datePicker = reactive({
            visible: false,
            value: ['12', '00', '00'],
        });
        const answer = computed(() => props.answer?.toString() || '');
        const handleOptionUpdate = (newValue: string) => {
            context.emit('change', props.questionUuid, newValue);
        };
        return () => (
            <section class='questionsWrapper questionsDate'>
                <GupoField modelValue={answer.value} is-link readonly placeholder='点击选择时间' onClick={() => (datePicker.visible = true)} />
                <GupoPopup show={datePicker.visible} onUpdate:show={e => (datePicker.visible = e)} position='bottom'>
                    <GupoTimePicker
                        columnsType={['hour', 'minute']}
                        modelValue={datePicker.value}
                        onUpdate:modelValue={e => (datePicker.value = e)}
                        onConfirm={() => {
                            handleOptionUpdate(datePicker.value.join(':'));
                            datePicker.visible = false;
                        }}
                        onCancel={() => (datePicker.visible = false)}
                    />
                </GupoPopup>
            </section>
        );
    },
});
</script>

<style scoped lang="less">
.questionsDate {
    :deep(.van-cell) {
        padding: calc(@space5 - 1.5px) 14px;
        border: 1px solid @colorBorder;
    }
}
</style>
