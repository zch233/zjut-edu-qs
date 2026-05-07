<script setup lang="ts">
import { GupoButton, GupoEmpty } from '@src/components/UI';
import success from '@src/assets/empty/success.png';
import { goBackWithoutIframe } from '@src/utils';
import { sendMessage } from '@src/utils/questionnaire';
import { useRoute } from 'vue-router';

const route = useRoute();
const handleClick = () => {
    sendMessage('success', route.query);
    goBackWithoutIframe(route.query);
};
</script>

<template>
    <div class="resultSuccess">
        <GupoEmpty :image="success" :description="route.query.resultSuccessDes || '填报成功'" />
        <GupoButton type="primary" round @click="handleClick">确定</GupoButton>
    </div>
</template>

<style scoped lang="less">
.resultSuccess {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 70vh;

    > button {
        height: 40px;
        padding: 0 72px;
        font-size: @fontSizeSubTitle;
    }

    :deep(.van-empty__description) {
        text-align: center;
    }
}
</style>
