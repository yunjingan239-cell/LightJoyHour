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
            <span class="title">健康档案</span>
            <span class="placeholder"></span>
        </div>
        <div class="content">
            <el-row :gutter="15">
                <el-col :span="12">
                    <div class="data-card">
                        <div class="label">当前体重</div>
                        <div class="value">55.0 <span class="unit">kg</span></div>
                    </div>
                </el-col>
                <el-col :span="12">
                    <div class="data-card">
                        <div class="label">目标体重</div>
                        <div class="value">50.0 <span class="unit">kg</span></div>
                    </div>
                </el-col>
            </el-row>

            <el-card shadow="never" class="mt-3 chart-card">
                <div class="chart-title">近期体重变化趋势</div>
                <el-empty description="暂无足够数据生成图表" image-size="100" />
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

.data-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    text-align: center;
}

.label {
    font-size: 13px;
    color: #999;
    margin-bottom: 8px;
}

.value {
    font-size: 24px;
    font-weight: bold;
    color: #67C23A;
}

.unit {
    font-size: 12px;
    font-weight: normal;
}

.mt-3 {
    margin-top: 15px;
}

.chart-card {
    border-radius: 12px;
    border: none;
}

.chart-title {
    font-weight: bold;
    color: #333;
    margin-bottom: 10px;
}
</style>