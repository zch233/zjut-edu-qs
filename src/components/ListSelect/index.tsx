import type { ListSelectItem, ListSelectProps } from './utils';
import { IconCloseOutlined } from 'gupo-icons-vue3';
import {
    Button as GpmButton,
    Checkbox as GpmCheckbox,
    CheckboxGroup as GpmCheckboxGroup,
    Picker as GpmPicker,
    Radio as GpmRadio,
    RadioGroup as GpmRadioGroup,
    Search as GpmSearch,
} from 'vant';
import { computed, defineComponent, ref, watch } from 'vue';
import { createNamespace } from './create';
import { listSelectProps } from './utils';
import './index.less';

export { listSelectProps };
export type { ListSelectProps };

const [name, bem] = createNamespace('list-select');

export default defineComponent(
    <T, IsArray = false>(props: ListSelectProps<T, IsArray>) => {
        const searchKey = ref('');
        const current = ref('');
        const displayList = computed(() =>
            props.list?.map(v => (typeof v === 'string' || typeof v === 'number' ? ({ text: v, value: v } as ListSelectItem<T>) : v))
        );
        const selectedData = computed(() => displayList.value.filter(v => ([] as (string | number)[]).concat(current.value).includes(v.value)));
        const handleSubmit = async () => {
            const value = props.simple ? current.value[0] : current.value;
            const valueData = !props.multiple ? selectedData.value[0] : selectedData.value;
            // @ts-expect-error it's so hard to write
            await props.onConfirm?.(value, valueData);
            props.onCancel?.();
        };
        const ComponentGroup = props.multiple ? GpmCheckboxGroup : GpmRadioGroup;
        const ComponentItem = props.multiple ? GpmCheckbox : GpmRadio;
        watch(
            () => props.defaultValue,
            () => {
                current.value = !props.multiple ? [].concat(props.defaultValue) : props.defaultValue;
            },
            { immediate: true }
        );

        return () =>
            props.simple ? (
                <GpmPicker
                    title={props.title ?? '请选择'}
                    v-model={current.value}
                    show-toolbar
                    columns={displayList.value}
                    onCancel={props.onCancel}
                    onConfirm={handleSubmit}
                />
            ) : (
                <section class={bem()}>
                    {props.headerVisible && (
                        <div class={bem('header')}>
                            <div class={bem('title')}>
                                {props.title ?? '请选择'} <IconCloseOutlined onClick={props.onCancel} />
                            </div>
                            {props.showSearch && (
                                <div class={bem('search')}>
                                    <GpmSearch v-model={searchKey.value} placeholder={props.title ?? '请选择'} />
                                </div>
                            )}
                        </div>
                    )}
                    <div class={bem('content')}>
                        <div class={bem('content__items')}>
                            <ComponentGroup
                                modelValue={props.multiple ? (current.value as any) : (current.value[0] as any)}
                                onUpdate:modelValue={v => {
                                    current.value = v;
                                    const value = props.simple ? current.value[0] : current.value;
                                    const valueData = !props.multiple ? selectedData.value[0] : selectedData.value;
                                    // @ts-expect-error it's so hard to write
                                    props.onChange?.(value, valueData);
                                }}
                            >
                                {displayList.value
                                    .filter(v => v.text.toString().includes(searchKey.value))
                                    .map(item => (
                                        <div
                                            key={item.value}
                                            class={bem('content__item', { active: ([] as (string | number)[]).concat(current.value).includes(item.value) })}
                                            onClick={() => props.onItemClick?.(item)}
                                        >
                                            <ComponentItem
                                                disabled={
                                                    item.disabled ||
                                                    (props.maxLength && props.maxLength <= current.value.length
                                                        ? !current.value.includes(item.value)
                                                        : item.disabled)
                                                }
                                                name={item.value}
                                                shape='round'
                                                label-position='left'
                                            >
                                                <p class='itemText'>
                                                    {item.text} {'desc' in item && <span>{item.desc}</span>}
                                                </p>
                                                {([] as (string | number)[]).concat(current.value).includes(item.value) && 'errorTip' in item && (
                                                    <p class='itemTip'>{item.errorTip}</p>
                                                )}
                                            </ComponentItem>
                                        </div>
                                    ))}
                            </ComponentGroup>
                        </div>
                        {props.footerVisible && (
                            <div class={bem('content__button')}>
                                <GpmButton
                                    type='primary'
                                    block
                                    onClick={handleSubmit}
                                    disabled={!!selectedData.value.find(v => 'errorTip' in v && v.errorTip) || !current.value}
                                >
                                    确认
                                </GpmButton>
                            </div>
                        )}
                    </div>
                </section>
            );
    },
    { name, props: listSelectProps } as any
);
