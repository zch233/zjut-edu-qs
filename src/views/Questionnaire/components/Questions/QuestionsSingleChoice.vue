<script lang="tsx">
import { GupoRadio, GupoRadioGroup, GupoImage, GupoField } from '@src/components/UI';
import type { PropType } from 'vue';
import { computed, defineComponent, ref, toRaw } from 'vue';
import type { QuestionnaireQuestion, QuestionnaireResultResultOption } from '@src/views/Questionnaire/types';
import QuestionTips from '@src/components/QuestionTips';
import ListSelect from '@src/components/ListSelect';
import { showPopupCustom } from '@src/hooks/usePopup/functionCall';

export default defineComponent({
    name: 'QuestionsSingleChoice',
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
        const answer = computed<Partial<QuestionnaireResultResultOption>>(() => props.answer?.[0] || {});
        const answerOptionId = computed(() => answer.value.option_id);
        const options = ref(toRaw(props.options).map(v => ({ ...v, input_value: '' })));
        const handleOptionUpdate = (newValue: number) => {
            context.emit(
                'change',
                props.questionUuid,
                options.value.find(v => v.option_id === newValue)
            );
        };
        return () => (
            <section class='questionsWrapper questionsSingleChoice noFieldLabel'>
                <GupoRadioGroup class='checkItem' modelValue={answerOptionId.value} onUpdate:modelValue={event => handleOptionUpdate(event)}>
                    {options.value.map(item => {
                        const _custom_setting = typeof item.custom_setting === 'string' ? JSON.parse(item.custom_setting) : item.custom_setting;
                        return (
                            <GupoRadio key={item.option_id} name={item.option_id} class={{ active: answerOptionId.value === item.option_id }}>
                                {item.type === 'text' ? (
                                    item.text
                                ) : (
                                    <>
                                        {item.text && <p>{item.text}</p>}
                                        <GupoImage width='30vw' fit='contain' src={item.img} />
                                    </>
                                )}
                                {answerOptionId.value === item.option_id && !!Number(item.is_append_textarea) && (
                                    <div class='tw-flex tw-items-center tw-mt-2'>
                                        <GupoField
                                            required={_custom_setting?.required}
                                            label='追加输入'
                                            class='tw-mr-2'
                                            type={_custom_setting?.validate || 'textarea'}
                                            rows='1'
                                            autosize
                                            modelValue={answer.value.input_value}
                                            onUpdate:modelValue={event => (item.input_value = event) && handleOptionUpdate(answerOptionId.value!)}
                                            onClick={e => e.stopPropagation()}
                                            border={false}
                                            placeholder='请输入'
                                        />
                                        <span class='tw-flex-shrink-0'>{_custom_setting?.unit}</span>
                                    </div>
                                )}
                                {answerOptionId.value === item.option_id && !!Number(item.is_append_select) && (
                                    <div class='tw-flex tw-items-center tw-mt-2'>
                                        <GupoField
                                            required={_custom_setting?.required}
                                            label='追加选择'
                                            class='tw-mr-2'
                                            readonly
                                            isLink
                                            modelValue={answer.value.select_value}
                                            onUpdate:modelValue={event => (item.select_value = event) && handleOptionUpdate(answerOptionId.value!)}
                                            border={false}
                                            placeholder='请选择'
                                            onClick={e => {
                                                e.stopPropagation();
                                                const multiple = _custom_setting.selectType === 'checkbox';
                                                const close = showPopupCustom({
                                                    multipleKey: `ListSelect-${item.option_id}`,
                                                    component: ListSelect,
                                                    componentProps: {
                                                        defaultValue: multiple ? answer.value.select_value?.split(',') : answer.value.select_value,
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
                            </GupoRadio>
                        );
                    })}
                </GupoRadioGroup>
            </section>
        );
    },
});
</script>

<style scoped lang="less">
.questionsSingleChoice {
    .tips {
        margin-top: @space2;
        font-size: @fontSizeTips;
        line-height: 1;
        color: @colorText2;
    }

    .van-cell {
        padding: @space1 14px;
        border: 1px solid @colorBorder;
    }

    :deep(.van-radio) {
        align-items: flex-start;
        padding: @space5 14px;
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

    :deep(.van-radio__label) {
        flex: 1;
        font-size: @fontSizeContent;
        line-height: 1.5;
    }
}
</style>
