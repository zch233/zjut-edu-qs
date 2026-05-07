<script lang="tsx">
import { defineComponent } from 'vue';
import type { QuestionnaireQuestionOption } from '@src/views/AD/types';
import Selector from '@src/components/Selector/index.vue';

export default defineComponent({
    name: 'NormalItem',
    props: {
        option: {
            type: Object as PropType<QuestionnaireQuestionOption>,
            required: true,
        },
    },
    emits: ['update:option'],
    setup(props, context) {
        return () => (
            <div class='normalItem'>
                <p class='normalItem-title'>{props.option.descpt}</p>
                <p class='normalItem-content'>{props.option.type === 'image' ? <img src={props.option.text} alt='' /> : <span>{props.option.text}</span>}</p>
                <p class='normalItem-selector'>
                    <Selector value={props.option.input_value} onChange={e => context.emit('update:option', { ...props.option, input_value: e })} />
                </p>
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.normalItem {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: @space1;
    font-size: calc(@fontSizeFootnote - 1px);
    border-right: 1px solid #2f3280;

    &-title {
        font-size: calc(@fontSizeFootnote - 3px);
        color: #2f3280;
    }

    &-content {
        margin: @space2 0 @space1;

        > img {
            width: 100%;
        }
    }

    &-selector {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: auto;
    }
}

@media screen and (max-width: 420px) {
    .normalItem {
        border-right: none;

        &-title {
            font-size: @fontSizeContent;
        }

        &-content {
            font-size: @fontSizeTitle;
            font-weight: bold;
            text-align: center;

            > img {
                width: 73%;
            }
        }

        &-selector {
            justify-content: flex-end;
        }
    }
}
</style>
