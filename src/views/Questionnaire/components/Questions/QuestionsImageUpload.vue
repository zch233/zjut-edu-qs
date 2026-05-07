<script lang="tsx">
import { GupoUploader } from '@src/components/UI';
import { computed, defineComponent, ref } from 'vue';
import type { UploaderFileListItem } from 'vant';
import { updateImage } from '@src/views/Questionnaire/server';
import { closeToast, showLoadingToast } from '@src/utils/toast';
import { showToast } from '@src/utils/toast';

export default defineComponent({
    name: 'QuestionsImageUpload',
    emits: ['change'],
    props: {
        questionUuid: String,
        answer: String,
        imgUrl: String,
    },
    setup(props, context) {
        const answer = computed(() => (props.answer ? props.answer.split(',') : []));
        const _fileList = ref<(UploaderFileListItem & { urlKey?: string })[]>(
            props.imgUrl ? props.imgUrl.split(',').map((url, index) => ({ url, urlKey: answer.value[index] })) : []
        );
        const handleOptionUpdate = async (newValue: (UploaderFileListItem & { urlKey?: string })[]) => {
            _fileList.value = newValue.map(v => ({ ...v, url: v.content || v.url, objectUrl: v.content || v.url }));
            const uploadFile = newValue.filter(v => v.file);
            if (uploadFile.length) {
                showLoadingToast();
                const data = await Promise.all(
                    uploadFile.map(async ({ file }) => {
                        try {
                            const { data } = await updateImage(file!);
                            _fileList.value = _fileList.value.map(v => v.file === file ? ({
                                ...v,
                                url: data?.[0]?.url,
                                urlKey: data?.[0]?.key,
                                objectUrl: data?.[0]?.url,
                                file: undefined,
                                content: undefined,
                            }) : v);
                            return data?.[0];
                        } catch (err) {
                            console.warn('上传错误：', err);
                            return '';
                        }
                    })
                );
                if (!data.includes('')) closeToast();
            }
            context.emit(
                'change',
                props.questionUuid,
                _fileList.value
                    .map(v => v.urlKey)
                    .filter(Boolean)
                    .join(',')
            );
        };
        return () => (
            <section class='questionsWrapper questionsImageUpload'>
                <GupoUploader
                    modelValue={_fileList.value}
                    beforeRead={files => {
                        return []
                            .concat(files)
                            .map(file => {
                                if (!['jpg', 'jpeg', 'png', 'bmp', 'gif', 'webp'].find(v => file.type.includes(v))) {
                                    showToast({ message: '图片格式错误' });
                                    return false;
                                }
                                if (file.size > 1024 * 10 * 1024) {
                                    showToast({ message: '图片大小超过10MB' });
                                    return false;
                                }
                                return true;
                            })
                            .every(v => v);
                    }}
                    onUpdate:modelValue={event => handleOptionUpdate(event)}
                    multiple
                    // max-count={1}
                />
            </section>
        );
    },
});
</script>

<style scoped lang="less">
.questionsImageUpload {
    margin-right: -20px;
    :deep(.van-uploader__preview-image) {
        background-color: #F7F8FA;
    }
}
</style>
