import { computed, defineComponent, ref } from 'vue';
import './styles.less';

type Props = {
    text: string;
    lineClamp: string;
};

export default defineComponent(
    (props: Props) => {
        let initHeight = 0;
        const expandedRef = ref(false);
        const lineClampRef = computed(() => props.lineClamp || '1');
        const $questionTipsRef = ref();
        const lineHeight = computed(() => $questionTipsRef.value && parseFloat(getComputedStyle($questionTipsRef.value).lineHeight));
        const ellipsisStyleRef = computed(() => {
            if ($questionTipsRef.value?.offsetHeight && !initHeight) {
                initHeight = $questionTipsRef.value?.offsetHeight;
            }
            return {
                height: expandedRef.value ? `${$questionTipsRef.value?.scrollHeight}px` : initHeight ? `${initHeight}px` : 'auto',
                whiteSpace: expandedRef.value ? 'pre-wrap' : 'unset',
                display: expandedRef.value ? 'inline-block' : '-webkit-inline-box',
                textOverflow: '',
                '--empty-height': -lineHeight.value + 'px',
                '--line-clamp': lineClampRef.value,
            };
        });
        const QuestionTipsExpand = () =>
            $questionTipsRef.value?.scrollHeight > initHeight && (
                <span
                    class={'questionTips-expand'}
                    onClick={e => {
                        e.stopPropagation();
                        expandedRef.value = !expandedRef.value;
                    }}
                >
                    {expandedRef.value ? '收起' : '展开'}
                </span>
            );

        return () => (
            <span ref={$questionTipsRef} class='questionTips' style={ellipsisStyleRef.value}>
                <QuestionTipsExpand />
                {props.text}
            </span>
        );
    },
    {
        name: 'QuestionTips',
        props: ['text', 'lineClamp'],
    }
);
