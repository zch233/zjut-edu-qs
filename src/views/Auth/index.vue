<script lang="tsx">
import { defineComponent } from 'vue';
import { GupoEmpty } from '@src/components/UI';
import { useRoute } from 'vue-router';

export default defineComponent({
    name: 'Auth',
    setup() {
        const route = useRoute();
        const errorMap = {
            403: {
                image: 'error',
                description: '请退出重新登录',
            },
            404: {
                image: 'search',
                description: '请求的页面不存在',
            },
        };
        return () => (
            <section class='auth'>
                {
                    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                    // @ts-ignore
                    <GupoEmpty {...(errorMap[route.query.type] || {})} />
                }
            </section>
        );
    },
});
</script>

<style lang="less" scoped></style>
