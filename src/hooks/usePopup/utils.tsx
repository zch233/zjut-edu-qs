import type { gupoPopupProps } from '@src/components/UI';
import type { ExtractPublicPropTypes, MaybeRefOrGetter } from 'vue';
import { GupoPopup } from '@src/components/UI';
import { mountComponent, useExpose } from './component';
import { computed, defineComponent, nextTick, ref, shallowRef, toValue } from 'vue';

export const instance: Record<PropertyKey, any> = {};
export const unmount: Record<PropertyKey, ReturnType<typeof mountComponent>['unmount']> = {};

type GupoPopupProps = ExtractPublicPropTypes<typeof gupoPopupProps>;
export type _PopupCustomOptions = {
    component: ReturnType<typeof defineComponent>;
    componentProps?: any;
    destroyAfterClose?: boolean;
    delay?: boolean;
    multipleKey?: PropertyKey;
    extraComponentProps?: PropertyKey;
    showPopup?: boolean;
    class?: string;
} & GupoPopupProps;

export type PopupCustomOptions = MaybeRefOrGetter<_PopupCustomOptions>;

export const getCurrentInstanceName = (options: PopupCustomOptions) => toValue(options).multipleKey || toValue(options).component.name || 'default';

export const createInstance = (options: PopupCustomOptions) => {
    const { component, componentProps, destroyAfterClose, delay, showPopup, multipleKey, ...restPopupProps } = toValue(options);
    const _name = getCurrentInstanceName(options);
    if (!instance[_name]) {
        const { instance: _instance, unmount: _unmount } = mountComponent(
            defineComponent(() => {
                const visible = ref(false);
                const toggle = (e: boolean) => {
                    visible.value = e;
                    if (!e && toValue(options).destroyAfterClose) {
                        setTimeout(() => {
                            instance[_name] = undefined;
                            unmount[_name]();
                        }, Number(restPopupProps.duration || 0.3) * 1000);
                    }
                };
                const MyComponent = shallowRef<_PopupCustomOptions['component']>();
                const _extraComponentProps = ref({});
                useExpose({
                    open: (renderComponent: _PopupCustomOptions['component'], extraComponentProps: Record<PropertyKey, any>) => {
                        toggle(true);
                        _extraComponentProps.value = extraComponentProps || {};
                        if (delay && !MyComponent.value) nextTick(() => toggle(false));
                        if (MyComponent.value === renderComponent) return;
                        MyComponent.value = renderComponent;
                    },
                    toggle,
                });
                const popupVisibleProps = computed(() => ({ show: visible.value, 'onUpdate:show': toggle }));
                const MyComponentRender = (props?: Record<any, any>) =>
                    !!MyComponent.value && (
                        <MyComponent.value {...props} {...popupVisibleProps.value} {...toValue(options).componentProps} {..._extraComponentProps.value} />
                    );
                return () =>
                    showPopup === false ? (
                        MyComponentRender({
                            show: visible.value,
                            'onUpdate:show': toggle,
                        })
                    ) : (
                        <GupoPopup position='bottom' round {...popupVisibleProps.value} {...restPopupProps}>
                            {MyComponentRender(popupVisibleProps.value)}
                        </GupoPopup>
                    );
            })
        );
        instance[_name] = _instance;
        unmount[_name] = _unmount;
    }
};
