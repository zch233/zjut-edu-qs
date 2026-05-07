import { GupoPopup, gupoPopupProps } from '@src/components/UI';
import { defineComponent, ref } from 'vue';

export const usePopup = (): {
    showPopup: () => void;
    closePopup: () => void;
    Popup: ReturnType<typeof defineComponent>;
} => {
    const visible = ref(false);
    return {
        showPopup: () => (visible.value = true),
        closePopup: () => (visible.value = false),
        Popup: defineComponent({
            props: gupoPopupProps,
            setup(props, context) {
                return () => (
                    <GupoPopup {...{ ...props, ...context.attrs }} show={visible.value} onUpdate:show={e => (visible.value = e)}>
                        {context.slots.default?.()}
                    </GupoPopup>
                );
            },
        }),
    };
};
