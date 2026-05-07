<script lang="tsx">
import { defineComponent, onMounted, ref } from 'vue';

export default defineComponent({
    name: 'PageFooter',
    setup(props, { slots }) {
        const height = ref('0px');
        const content = ref();
        onMounted(() => {
            height.value = content.value.offsetHeight + 'px';
        });
        return () => (
            <div class='pageFooter' style={{ height: height.value }}>
                <div class='pageFooter-main' ref={content}>
                    {slots.default?.()}
                </div>
            </div>
        );
    },
});
</script>

<style scoped lang="less">
.pageFooter {
    &-main {
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        background-color: #fff;
        box-shadow: 0 0 10px rgba(146, 146, 146, 0.16);
    }
}
</style>
