<script lang="tsx">
import { defineComponent } from 'vue';
import type { QuestionnaireQuestionOption, QuestionnaireQuestionOptionsGroup } from '@src/views/AD/types';
import Selector from '@src/components/Selector/index.vue';

export default defineComponent({
    name: 'GroupItem',
    props: {
        items: {
            type: Array as PropType<string[]>,
        },
        optionsGroup: {
            type: Array as PropType<QuestionnaireQuestionOptionsGroup[]>,
            required: true,
        },
    },
    emits: ['update:optionsGroup'],
    setup(props, context) {
        const updateItem = function <T>(origin: T[], item: T, index: number): T[] {
            return origin
                .slice(0, index)
                .concat(item)
                .concat(origin.slice(index + 1));
        };
        return () => (
            <table class='groupItem'>
                <tr class='bottomLine'>
                    {props.items &&
                        ['', ...props.items].map((v, index) => (
                            <td class={{ leftLine: index, 'groupItem-title': true }} key={v}>
                                {v}
                            </td>
                        ))}
                </tr>
                {props.optionsGroup.map((group, groupIndex) => (
                    <tr key={groupIndex} class={{ bottomLine: groupIndex < props.optionsGroup.length - 1 }}>
                        <td>{group.title}</td>
                        {group.options.map((item, index) => (
                            <td class='leftLine' key={index}>
                                <Selector
                                    value={item.input_value}
                                    onChange={e =>
                                        context.emit(
                                            'update:optionsGroup',
                                            updateItem<QuestionnaireQuestionOptionsGroup>(
                                                props.optionsGroup,
                                                {
                                                    ...props.optionsGroup[groupIndex],
                                                    options: updateItem<QuestionnaireQuestionOption>(group.options, { ...item, input_value: e }, index),
                                                },
                                                groupIndex
                                            )
                                        )
                                    }
                                />
                            </td>
                        ))}
                    </tr>
                ))}
            </table>
        );
    },
});
</script>

<style lang="less" scoped>
.groupItem {
    width: 100%;
    height: 100%;
    text-align: center;
    border-right: 1px solid #2f3280;

    .leftLine {
        border-left: 1px solid #2f3280;
    }

    .bottomLine {
        border-bottom: 1px solid #2f3280;
    }

    td {
        padding: @space1 0;
    }
}

@media screen and (max-width: 420px) {
    .groupItem {
        margin: @space2 0;
        border: 1px solid #2f3280;
    }
}
</style>
