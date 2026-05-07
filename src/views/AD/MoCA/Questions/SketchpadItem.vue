<script lang="tsx">
import { defineComponent } from 'vue';
import type { QuestionnaireQuestionOption } from '@src/views/AD/types';
import Sketchpad from '@src/components/Sketchpad/index.vue';
import Selector from '@src/components/Selector/index.vue';

export default defineComponent({
    name: 'SketchpadItem',
    props: {
        option: {
            type: Object as PropType<QuestionnaireQuestionOption>,
            required: true,
        },
    },
    emits: ['update:option'],
    setup(props, context) {
        return () => (
            <div class='sketchpadItem'>
                <div class='sketchpadItem-title'>{props.option.descpt}</div>
                <div class='sketchpadItem-image'>
                    <Sketchpad
                        imageBg={props.option.img}
                        value={props.option.upload_img}
                        onChange={e => context.emit('update:option', { ...props.option, upload_img: e })}
                    />
                </div>
                <div class='sketchpadItem-selector'>
                    <Selector value={props.option.input_value} onChange={e => context.emit('update:option', { ...props.option, input_value: e })} />
                </div>
            </div>
        );
    },
});
</script>

<style lang="less" scoped>
.sketchpadItem {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: @space1;
    border-right: 1px solid #2f3280;

    &-title {
        padding-bottom: @space1;
        font-size: calc(@fontSizeFootnote - 3px);
        color: #2f3280;
    }

    &-image {
        margin: @space2 0;

        :deep(.sketchpad) {
            &-main-placeholder {
                min-height: 90px;
                background-color: transparent;
            }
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
    .sketchpadItem {
        border-right: none;

        &-title {
            font-size: @fontSizeContent;
        }

        &-image {
            :deep(.sketchpad) {
                &-main-placeholder {
                    height: 140px;
                    background-position: center;
                }
            }
        }

        &-selector {
            justify-content: flex-end;
        }
    }
}
</style>
