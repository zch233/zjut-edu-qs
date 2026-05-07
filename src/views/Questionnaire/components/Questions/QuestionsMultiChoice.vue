<script lang="tsx">
import { GupoCheckbox, GupoCheckboxGroup, GupoImage, GupoField } from '@src/components/UI';
import type { PropType } from 'vue';
import { computed, defineComponent, reactive } from 'vue';
import type { QuestionnaireQuestion, QuestionnaireResultResultOption } from '@src/views/Questionnaire/types';
import QuestionTips from '@src/components/QuestionTips';
import { showPopupCustom } from '@src/hooks/usePopup/functionCall';
import ListSelect from '@src/components/ListSelect';

export default defineComponent({
    name: 'QuestionsMultiChoice',
    emits: ['change'],
    props: {
        questionUuid: String,
        options: {
            type: Array as PropType<QuestionnaireQuestion['options']>,
            require: true,
            default: () => [],
        },
        answer: {
            type: Array as PropType<QuestionnaireResultResultOption[]>,
        },
    },
    setup(props, context) {
        const answer = computed(() => props.answer || []);
        const answerOptionIds = computed(() => answer.value?.map(v => v.option_id));
        const options = reactive({
            list: props.options.map(v => ({ input_value: answer.value.find(a => a.option_id === v.option_id)?.input_value || '', ...v })),
        });
        const handleOptionUpdate = (newValue: number[]) => {
            context.emit(
                'change',
                props.questionUuid,
                options.list.filter(v => newValue.includes(v.option_id))
            );
        };
        const handleCheckboxGroupChange = (value: number[]) => {
            // 所选的结果是否包含 is_exclusive 的选项
            const exclusive = value.filter(v =>
                options.list
                    .filter(v => v.is_exclusive?.toString() === '1')
                    .map(v => v.option_id)
                    .includes(v)
            );
            handleOptionUpdate(exclusive.length ? value.slice(-1) : value);
        };
        return () => (
            <section class='questionsWrapper questionsMultiChoice noFieldLabel'>
                <GupoCheckboxGroup modelValue={answerOptionIds.value} onUpdate:modelValue={handleCheckboxGroupChange}>
                    {options.list.map(item => {
                        const _custom_setting = typeof item.custom_setting === 'string' ? JSON.parse(item.custom_setting) : item.custom_setting;
                        return (
                            <GupoCheckbox
                                shape='square'
                                key={item.option_id}
                                name={item.option_id}
                                class={{ active: answerOptionIds.value.includes(item.option_id) }}
                            >
                                {item.type === 'text' ? (
                                    item.text
                                ) : (
                                    <>
                                        {item.text && <p>{item.text}</p>}
                                        <GupoImage width='30vw' fit='contain' src={item.img} />
                                    </>
                                )}
                                {answerOptionIds.value.includes(item.option_id) && !!Number(item.is_append_textarea) && (
                                    <div class='tw-flex tw-items-center tw-mt-2'>
                                        <GupoField
                                            required={_custom_setting?.required}
                                            label='追加输入'
                                            class='tw-mr-2'
                                            type={_custom_setting?.validate || 'textarea'}
                                            rows='1'
                                            autosize
                                            modelValue={answer.value?.find(v => v.option_id === item.option_id)?.input_value}
                                            onUpdate:modelValue={event => (item.input_value = event) && handleOptionUpdate(answerOptionIds.value)}
                                            onClick={e => e.stopPropagation()}
                                            border={false}
                                            placeholder='请输入'
                                        />
                                        <span class='tw-flex-shrink-0'>{_custom_setting?.unit}</span>
                                    </div>
                                )}
                                {answerOptionIds.value.includes(item.option_id) && !!Number(item.is_append_select) && (
                                    <div class='tw-flex tw-items-center tw-mt-2'>
                                        <GupoField
                                            required={_custom_setting?.required}
                                            label='追加选择'
                                            class='tw-mr-2'
                                            readonly
                                            isLink
                                            modelValue={answer.value?.find(v => v.option_id === item.option_id)?.select_value}
                                            onUpdate:modelValue={event => (item.select_value = event) && handleOptionUpdate(answerOptionIds.value!)}
                                            border={false}
                                            placeholder='请选择'
                                            onClick={e => {
                                                e.stopPropagation();
                                                const multiple = _custom_setting.selectType === 'checkbox';
                                                const close = showPopupCustom({
                                                    multipleKey: `ListSelect-${item.option_id}`,
                                                    component: ListSelect,
                                                    componentProps: {
                                                        defaultValue: multiple
                                                            ? answer.value?.find(v => v.option_id === item.option_id)?.select_value?.split(',')
                                                            : answer.value?.find(v => v.option_id === item.option_id)?.select_value,
                                                        multiple,
                                                        list: _custom_setting.options || [],
                                                        onConfirm: (value: any) => {
                                                            item.select_value = [].concat(value).join(',');
                                                            close();
                                                        },
                                                        onCancel: () => close(),
                                                    },
                                                });
                                            }}
                                        />
                                    </div>
                                )}
                                {item.descpt && (
                                    <p class='tips'>
                                        <QuestionTips text={item.descpt} lineClamp='2' />
                                    </p>
                                )}
                            </GupoCheckbox>
                        );
                    })}
                </GupoCheckboxGroup>
            </section>
        );
    },
});
</script>

<style scoped lang="less">
.questionsMultiChoice {
    .tips {
        margin-top: @space3;
        font-size: @fontSizeTips;
        line-height: 1.3;
        color: @colorText2;
    }

    .van-cell {
        padding: @space1 14px;
        margin-top: @space2;
        border: 1px solid @colorBorder;
    }

    :deep(.van-checkbox__label) {
        flex: 1;
    }

    :deep(.van-checkbox) {
        align-items: flex-start;
        padding: calc(@space5 + 0.5px) 14px;
        border: 1px solid @colorBorder;

        &:not(:last-child) {
            margin-bottom: -1px;
        }

        &.active {
            position: relative;
            background-color: @colorMasterLight2;
            border: 1px solid @colorMaster;
        }
    }
}
</style>
