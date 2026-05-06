<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()
</script>

<template>
    <div class="sub-page">
        <div class="header">
            <el-icon class="back-icon" @click="router.back()">
                <ArrowLeft />
            </el-icon>
            <span class="title">餐食计划</span>
            <span class="placeholder"></span>
        </div>
        <div class="content">
            <el-card shadow="never" class="meal-card">
                <template #header>
                    <div class="meal-title">🍳 早餐 (300 kcal)</div>
                </template>
                <p>全麦吐司 2片</p>
                <p>脱脂牛奶 200ml</p>
                <p>水煮蛋 1个</p>
            </el-card>

            <el-card shadow="never" class="meal-card mt-3">
                <template #header>
                    <div class="meal-title">🥗 午餐 (500 kcal)</div>
                </template>
                <p>香煎鸡胸肉 150g</p>
                <p>糙米饭 100g</p>
                <p>清炒西蓝花 200g</p>
            </el-card>

            <el-card shadow="never" class="meal-card mt-3">
                <template #header>
                    <div class="meal-title">🍲 晚餐 (400 kcal)</div>
                </template>
                <p>清蒸鲈鱼 150g</p>
                <p>凉拌菠菜 200g</p>
                <p>紫薯 1小个</p>
            </el-card>
        </div>
    </div>
</template>

<style scoped>
.sub-page {
    min-height: 100vh;
    background: #f8f9fa;
}

.header {
    position: sticky;
    top: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px;
    background: white;
    z-index: 10;
    font-weight: bold;
}

.back-icon {
    font-size: 20px;
    cursor: pointer;
}

.placeholder {
    width: 20px;
}

.content {
    padding: 15px;
}

.meal-card {
    border-radius: 12px;
    border: none;
}

.meal-title {
    font-weight: bold;
    color: #409EFF;
}

.mt-3 {
    margin-top: 15px;
}

p {
    margin: 5px 0;
    color: #666;
    font-size: 14px;
}
</style>