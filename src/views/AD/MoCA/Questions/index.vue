<script lang="tsx">
import { defineComponent } from 'vue';
import type { QuestionnaireQuestionOption, QuestionnaireQuestionOptionsGroup } from '@src/views/AD/types';
import SketchpadItem from '@src/views/AD/MoCA/Questions/SketchpadItem.vue';
import NormalItem from '@src/views/AD/MoCA/Questions/NormalItem.vue';
import GroupItem from '@src/views/AD/MoCA/Questions/GroupItem.vue';

export default defineComponent({
    name: 'Questions',
    props: {
        options: {
            type: Array as PropType<QuestionnaireQuestionOption[]>,
        },
        optionsGroup: {
            type: Array as PropType<QuestionnaireQuestionOptionsGroup[]>,
        },
        optionsGroupItems: Array as PropType<string[]>,
        hasScore: Boolean,
    },
    emits: ['update:options', 'update:optionsGroup'],
    setup(props, context) {
        const updateOptions = (item: QuestionnaireQuestionOption, index: number) =>
            context.emit(
                'update:options',
                props
                    .options!.slice(0, index)
                    .concat(item)
                    .concat(props.options!.slice(index + 1))
            );
        return () => (
            <div class='questions'>
                {props.options && (
                    <div class='questions-main'>
                        {props.options.map((option, index) =>
                            option.type === 'is_write' ? (
                                <SketchpadItem key={index} option={option} onUpdate:option={(item: any) => updateOptions(item, index)} />
                            ) : (
                                <NormalItem key={index} option={option} onUpdate:option={item => updateOptions(item, index)} />
                            )
                        )}
                    </div>
                )}
                {props.optionsGroup && (
                    <div class='questions-mainGroup'>
                        <GroupItem
                            optionsGroup={props.optionsGroup}
                            onUpdate:optionsGroup={e => context.emit('update:optionsGroup', e)}
                            items={props.optionsGroupItems}
                        />
                    </div>
                )}
                <div class='questions-score'>
                    <span class='label'>得分：</span>
                    <div class='score'>
                        {props.hasScore
                            ? props.options
                                ? props.options.reduce((a, b) => a + (b.input_value ? b.score : 0), 0)
                                : props.optionsGroup?.reduce((a, b) => a + b.options.reduce((aa, bb) => aa + (bb.input_value ? bb.score : 0), 0), 0)
                            : '不计分'}
                    </div>
                </div>
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.questions {
    display: flex;
    height: 100%;

    &-main {
        display: flex;
        flex: 1;
    }

    &-mainGroup {
        flex: 1;
    }

    &-score {
        display: flex;
        flex-shrink: 0;
        align-items: flex-end;
        justify-content: center;
        width: 3em;
        text-align: center;
        background-color: #f7f9fc;

        > .label {
            display: none;
        }
    }
}

@media screen and (max-width: 420px) {
    .questions {
        flex-direction: column;

        &-main {
            flex-direction: column;
        }

        &-score {
            width: 100%;
            padding: @space1 @space3 @space2;
            margin-top: @space2;
            line-height: 1.2;
            color: #006fff;
            background-color: #ebf4ff;
            border-radius: 6px;

            > .label {
                display: block;
            }

            > .score {
                flex: 1;
                font-size: calc(@fontSizeHeadline + 4px);
                text-align: center;
                border-bottom: 1px solid #006fff;
            }
        }
    }
}
</style>
