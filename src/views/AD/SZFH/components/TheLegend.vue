<script lang="tsx">
import { defineComponent } from 'vue';

export default defineComponent({
    name: 'TheLegend',
    setup() {
        return () => (
            <div class='theLegend'>
                <div class='theLegend-row'>
                    {[...Array(9).keys()].map(v => (
                        <p key={v}>{v + 1}</p>
                    ))}
                </div>
                <div class='theLegend-row simple'>
                    {['—', '⊥', 'Π', 'L', 'U', 'O', '∧', '×', '＝'].map(v => (
                        <p key={v}>{v}</p>
                    ))}
                </div>
            </div>
        );
    },
});
</script>

<style lang="less">
.theLegend {
    color: @colorMaster;
    background-color: #fff;
    border: 1px solid @colorBorder;

    &-row {
        display: flex;

        &.simple {
            font-size: @fontSizeFootnote;
        }

        &:not(:last-child) {
            border-bottom: 1px solid @colorBorder;
        }

        > p {
            padding: 4px 0;
            flex: 1;
            text-align: center;

            &:not(:last-child) {
                border-right: 1px solid @colorBorder;
            }
        }
    }
}
</style>
