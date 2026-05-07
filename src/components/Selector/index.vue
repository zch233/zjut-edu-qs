<script lang="tsx">
import { computed, defineComponent } from 'vue';
import { IconCheckOutlined, IconCloseOutlined } from 'gupo-icons-vue3';

export default defineComponent({
    name: 'Selector',
    props: {
        single: Boolean,
        split: Boolean,
        value: [Number, String],
        type: String,
        score: {
            type: [Number, Array] as PropType<number | number[] | { value: number; text: string }[]>,
        },
    },
    emits: ['change'],
    setup(props, context) {
        const score = computed(() => {
            let scoreTemp = [];
            if (typeof props.score === 'number') {
                scoreTemp = [props.score, 0];
            } else if (props.score === undefined || !props.score?.length) {
                scoreTemp = [1, 0];
            } else {
                scoreTemp = props.score;
            }
            return scoreTemp.map(v => ({ value: typeof v === 'number' ? v : v?.value, text: typeof v === 'number' ? '' : v?.text }));
        });
        return () => (
            <div class={{ selector: true, split: props.split, single: props.single }}>
                {[{ icon: <IconCheckOutlined /> }, { icon: <IconCloseOutlined /> }]
                    .map((v, i) => ({ ...v, ...score.value[i] }))
                    .map((item, index) => (
                        <div
                            key={index}
                            class={{ 'selector-item': true, [`item${item.value}`]: true, active: props.value === item.value }}
                            onClick={() => {
                                context.emit('change', props.single ? (props.value === item.value ? 0 : item.value) : item.value);
                            }}
                        >
                            <span class='content'>{props.type === 'number' ? item.value : item.icon}</span>
                            {item.text && <p class='contentDes'>{item.text}</p>}
                        </div>
                    ))}
            </div>
        );
    },
});
</script>

<style lang="less">
.selector {
    display: flex;
    align-items: center;
    justify-content: center;

    &.split {
        width: 100%;
        height: 100%;
    }

    &.single {
        > *:not(:first-child) {
            display: none;
        }
    }

    &.split &-item,
    &.single &-item {
        height: 100%;
        border: none;
        flex: 1;

        &:not(:first-child) {
            border-left: 1px solid @colorBorder;
        }

        .content {
            display: flex;
            width: 14px;
            height: 14px;
            padding: 2px;
            border: 1px solid #939bac;
            border-radius: 50%;
            align-items: center;
            justify-content: center;
        }

        .contentDes {
            margin-left: 0.4em;
            font-size: @fontSizeFootnote;
            color: @colorText1;
        }

        &.active {
            color: #fff;
            background-color: unset;
        }

        &.active .content {
            background-color: #6f9946;
            border-color: #6f9946;
        }

        &.item0.active .content {
            background-color: @colorError;
            border-color: @colorError;
        }
    }

    &-item {
        display: flex;
        padding: 3px;
        font-size: calc(@fontSizeFootnote - 2px);
        color: #7f8190;
        border: 1px solid #939bac;
        transition: all 0.25s;
        align-items: center;
        justify-content: center;

        &:not(:last-child) {
            border-right: none;
        }

        &:first-child {
            border-radius: 2px 0 0 2px;
        }

        &:last-child {
            border-radius: 0 2px 2px 0;
        }

        &.active {
            color: #fff;
            background-color: #6f9946;
        }

        &.item0.active {
            background-color: @colorError;
        }
    }
}
@media screen and (max-width: 420px) {
    .selector {
        display: inline-flex;

        &-item {
            padding: 4px;
            font-size: calc(@fontSizeContent + 2px);

            &:first-child {
                border-radius: 4px 0 0 4px;
            }

            &:last-child {
                border-radius: 0 4px 4px 0;
            }
        }
    }
}
</style>
