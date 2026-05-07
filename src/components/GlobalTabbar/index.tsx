import { computed, defineComponent } from 'vue';
import { GupoTabbar, GupoTabbarItem } from '@src/components/UI';
import { useRoute } from 'vue-router';
import Icon from '@src/components/Icon';
import './index.less';

export default defineComponent({
    name: 'GlobalTabbar',
    setup() {
        const route = useRoute();
        const active = computed(() => route.name?.toString());
        return () => (
            <GupoTabbar modelValue={active.value}>
                {[
                    { name: 'Home', icon: 'home', title: '首页' },
                    { name: 'User', icon: 'user', title: '我的' },
                ].map(item => (
                    <GupoTabbarItem key={item.name} to={{ name: item.name }} name={item.name}>
                        {{
                            default: () => item.title,
                            icon: (props: { active: boolean }) => (props.active ? <Icon icon={`${item.icon}_active`} /> : <Icon icon={item.icon} />),
                        }}
                    </GupoTabbarItem>
                ))}
            </GupoTabbar>
        );
    },
});
