<script lang="tsx">
import { defineComponent, nextTick, ref } from 'vue';
import { SignatureBoard } from '@src/components/Sketchpad/signatureBoard';
import { GupoPopup } from '@src/components/UI';
import { IconClearOutlined, IconRollbackOutlined, IconSendOutlined, IconUndoOutlined } from 'gupo-icons-vue3';
import { isLandscapeOrientation } from '@src/utils';

export default defineComponent({
    name: 'Sketchpad',
    props: {
        image: String,
        value: String,
        imageBg: String,
        showImageBg: {
            type: Boolean,
            default: true,
        },
        placeholderRender: Function,
        popupRender: Function,
        appendOptions: {
            type: Array,
            default: () => [],
        },
    },
    emits: ['change'],
    expose: ['sketchpadUndo', 'sketchpadClear', 'sketchpadSave'],
    setup(props, context) {
        const canvas = ref();
        const sketchpad = ref();
        const sketchpadPopupVisible = ref(false);
        const sketchpadUndo = () => sketchpad.value.undo();
        const sketchpadClear = () => sketchpad.value.clear();
        const sketchpadSave = (stopHide?: boolean) => {
            !stopHide && (sketchpadPopupVisible.value = false);
            if (!sketchpad.value.isEmpty()) {
                context.emit('change', sketchpad.value.getJPG());
                // console.log(sketchpad.value.getRotateCanvas(-90).toDataURL());
            }
        };

        const DOM = () => (
            <div class='sketchpad'>
                <div class='sketchpad-main'>
                    {(!props.imageBg || !props.showImageBg) && props.image && (
                        <div class='sketchpad-main-image'>
                            <img src={props.image} alt='' />
                        </div>
                    )}
                    <div
                        style={{ backgroundImage: props.value || !props.showImageBg ? 'unset' : `url(${props.imageBg})` }}
                        class='sketchpad-main-placeholder'
                        onClick={async () => {
                            sketchpadPopupVisible.value = true;
                            if (!sketchpad.value) {
                                await nextTick();
                                sketchpad.value = new SignatureBoard(canvas.value, {
                                    width: window.innerWidth,
                                    height: window.innerHeight,
                                    minWidth: 3,
                                    maxWidth: 10,
                                    bgColor: '#fff',
                                    bgImage: props.imageBg,
                                });
                            }
                        }}
                    >
                        {props.value ? (
                            <img class={{ landscape: isLandscapeOrientation }} src={props.value} alt='' />
                        ) : (
                            props.placeholderRender?.() || <p>点此开始手写</p>
                        )}
                    </div>
                </div>
                <GupoPopup show={sketchpadPopupVisible.value} onUpdate:show={e => (sketchpadPopupVisible.value = e)} position='right'>
                    <div class='sketchpad-popup'>
                        <canvas class='sketchpad-popup-canvas' ref={canvas} />
                        {context.slots.popupRender?.() || props.popupRender?.()}
                        <div class='sketchpad-popup-tools'>
                            <button onClick={() => (sketchpadPopupVisible.value = false)}>
                                返回
                                <IconRollbackOutlined />
                            </button>
                            <button onClick={() => sketchpadUndo()}>
                                撤销
                                <IconUndoOutlined />
                            </button>
                            <button onClick={() => sketchpadClear()}>
                                清除
                                <IconClearOutlined />
                            </button>
                            <button onClick={() => sketchpadSave()}>
                                保存
                                <IconSendOutlined />
                            </button>
                            {props.appendOptions}
                        </div>
                    </div>
                </GupoPopup>
            </div>
        );
        return {
            DOM,
            sketchpadUndo,
            sketchpadClear,
            sketchpadSave,
        };
    },
    render() {
        return this.DOM();
    },
});
</script>

<style lang="less">
.sketchpad {
    flex: 1;
    height: 100%;

    &-main {
        display: flex;
        height: 100%;

        img {
            width: 100%;
        }

        &-image {
            flex: 1;
        }

        &-placeholder {
            display: flex;
            min-height: 30px;
            color: #fff;
            background-color: #f2f2f2;
            flex: 1;
            align-items: center;
            justify-content: center;
            background-repeat: no-repeat;
            background-size: contain;

            > p {
                padding: 0.3em 1.1em;
                background-color: @colorText3;
                border-radius: 4px;
                opacity: 0.5;
            }
        }
    }

    &-popup {
        position: relative;
        width: 100vw;
        height: 100vh;
        background-color: #fff;

        &-canvas {
            vertical-align: middle;
        }

        &-tools {
            position: absolute;
            bottom: 14px;
            left: 50%;
            display: flex;
            width: 90%;
            padding: @space2;
            background-color: #fff;
            border: 1px solid @colorBorder;
            border-radius: 4px;
            transform: translateX(-50%);
            box-shadow: 0 7px 14px rgba(0, 0, 0, 0.05), 0 0 3.12708px rgba(0, 0, 0, 0.08), 0px 0px 0.931014px rgba(0, 0, 0, 0.17);
            justify-content: space-between;

            button {
                padding: 4px;
                margin: 0;
                background-color: #fff;
                border: none;
                border-radius: 2px;

                &:active {
                    background-color: #f5f5f5;
                }
            }
        }
    }
}
</style>
