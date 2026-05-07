<script lang="tsx">
import { defineComponent, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { upload } from '@src/components/PadHeader/server';
import { showDialog } from '@src/utils/dialog';
import { showLoadingToast, closeToast } from '@src/utils/toast';

export default defineComponent({
    name: 'PadHeader',
    props: {
        title: String,
        submitButtonVisible: Boolean,
    },
    emits: ['submit'],
    setup(props, context) {
        const route = useRoute();
        const height = ref(0);
        const $padHeader = ref();

        const calculateHeight = () => (height.value = $padHeader.value.offsetHeight);
        onMounted(() => {
            calculateHeight();
        });

        watch(
            () => props.title,
            () => {
                nextTick(() => calculateHeight());
            }
        );

        return () => (
            <section class='padHeader' style={{ height: height.value + 'px' }}>
                <div class='padHeader-main' ref={$padHeader}>
                    <div class='padHeader-main-item left'>
                        <button
                            onClick={() => {
                                window.parent.postMessage({ type: 'goBack' }, '*');
                                if (window.frames.length === window.parent.frames.length) {
                                    route.query.goback ? window.location.replace(decodeURIComponent(route.query.goback as string)) : window.history.back();
                                }
                            }}
                        >
                            返回工作台
                        </button>
                        <button class='takePhoto'>
                            拍照
                            <input
                                onChange={async e => {
                                    const file = (e.target as HTMLInputElement).files?.[0];
                                    if (file) {
                                        const formData = new FormData();
                                        formData.append('file', file);
                                        showLoadingToast();
                                        const data = await upload(formData);
                                        closeToast();
                                        await showDialog({
                                            message: () => <img src={URL.createObjectURL(new Blob([data as any], { type: 'image/jpeg' }))} alt='' />,
                                        });
                                    }
                                }}
                                type='file'
                                accept='image/*'
                            />
                        </button>
                        <button class='disabled'>打印</button>
                    </div>
                    <p class='padHeader-main-item title'>{props.title || 'AD智能交互量表'}</p>
                    <div class='padHeader-main-item right'>
                        <button class='disabled'>录音</button>
                        {props.submitButtonVisible && <button onClick={() => context.emit('submit')}>保存</button>}
                    </div>
                </div>
            </section>
        );
    },
});
</script>

<style lang="less">
.padHeader {
    &-main {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 10;
        display: flex;
        width: 100%;
        padding: @space1 @space2;
        background-color: #fff;
        box-shadow: 0 0 14px rgba(146, 146, 146, 0.16);
        align-items: center;

        &-item {
            flex: 1;

            button {
                padding: 2px 6px;
                margin: 0;
                font-size: calc(@fontSizeFootnote - 2px);
                color: #fff;
                background-color: @colorMaster;
                border: none;
                border-radius: 2px;

                &:active {
                    background-color: @colorMasterLight1;
                }

                &.disabled {
                    background-color: @colorText3;
                }

                &:not(:last-child) {
                    margin-right: @space1;
                }

                &.takePhoto {
                    position: relative;

                    input {
                        position: absolute;
                        top: 0;
                        right: 0;
                        bottom: 0;
                        left: 0;
                        opacity: 0;
                    }
                }
            }

            &.title {
                font-size: @fontSizeTips;
                font-weight: bold;
                text-align: center;
            }

            &.right {
                text-align: right;
            }
        }
    }
}
</style>
