import { computed, ref } from 'vue';
import { useCountDown as _useCountDown } from '@vant/use';
import './style.less';

export const useCountDown = (options: { onFinish?: () => void }) => {
    const endText = ref('');
    const countDown = _useCountDown({
        time: 90 * 1000,
        onFinish: () => {
            options?.onFinish?.();
            endText.value = '计时结束，请提交';
        },
    });
    const remaining = computed(() => Math.floor(countDown.current.value?.total / 1000));
    const countDownStart = () => countDown.start();
    const CountDown = () => (
        <div class='countDown'>
            {endText.value || (
                <>
                    <label>倒计时：</label>
                    {remaining.value}秒
                </>
            )}
        </div>
    );
    return {
        CountDown,
        countDownStart,
        remaining,
    };
};
