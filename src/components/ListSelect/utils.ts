interface BaseListItem {
    text: any;
    value: any;
    disabled?: boolean;
    desc?: string;
    errorTip?: string;
}

export type ListSelectItem<T> = {
    [K in keyof T]?: T[K];
} & BaseListItem;

export type ListSelectPropsConfirm<T, IsArray> = (
    a: IsArray extends true ? BaseListItem['value'][] : BaseListItem['value'],
    b: IsArray extends true ? ListSelectItem<T>[] : ListSelectItem<T>
) => any;

export interface ListSelectProps<T, IsArray> {
    maxLength?: number;
    headerVisible?: boolean;
    footerVisible?: boolean;
    simple?: boolean;
    multiple?: boolean;
    onConfirm?: ListSelectPropsConfirm<T, IsArray>;
    onChange?: ListSelectPropsConfirm<T, IsArray>;
    onCancel?: () => void;
    list: (string | number)[] | ListSelectItem<T>[];
    defaultValue?: any;
    title?: string;
    showSearch?: boolean;
    onItemClick?: (a: ListSelectItem<T>) => void;
}

export const listSelectProps = {
    maxLength: Number,
    headerVisible: {
        type: Boolean,
        default: true,
    },
    footerVisible: {
        type: Boolean,
        default: true,
    },
    simple: Boolean,
    multiple: Boolean,
    onConfirm: Function,
    onChange: Function,
    onCancel: Function,
    list: { type: Array, required: true },
    defaultValue: [String, Number, Object, Array],
    title: String,
    showSearch: Boolean,
    onItemClick: Function,
} as const;
