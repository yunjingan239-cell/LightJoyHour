<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
    Bell,
    IceTea,     // 新品上新
    PriceTag,   // 价格下调/调整
    Bowl,       // 时令特色
    CircleCheckFilled
} from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'

import { getSystemNews } from '@/api/move/info'

const router = useRouter()

const newsList = ref<any[]>([])

const getStyleConfig = (tag: string) => {
    if (tag === '新品上新') return { icon: IceTea, themeColor: '#B88B8D', bgColor: '#F9F0F0', iconGradient: 'linear-gradient(135deg, #D4A5A7 0%, #B88B8D 100%)' }
    if (tag === '价格下调' || tag === '价格调整') return { icon: PriceTag, themeColor: '#BAA382', bgColor: '#F8F5F0', iconGradient: 'linear-gradient(135deg, #D1C0A5 0%, #BAA382 100%)' }
    if (tag === '时令特色') return { icon: Bowl, themeColor: '#7FB8A3', bgColor: '#F0F7F4', iconGradient: 'linear-gradient(135deg, #A4C7B6 0%, #7FB8A3 100%)' }
    return { icon: Bell, themeColor: '#8DA1B8', bgColor: '#F0F4F8', iconGradient: 'linear-gradient(135deg, #A8B8CC 0%, #8DA1B8 100%)' }
}

onMounted(async () => {
    try {
        const res: any = await getSystemNews()
        if (res && res.code === 200) {
            const fetchedNews = res.data.newsList.map((item: any) => ({
                ...item,
                ...getStyleConfig(item.tag)
            }))
            fetchedNews.sort((a: any, b: any) => new Date(b.time).getTime() - new Date(a.time).getTime())

            newsList.value = fetchedNews
        }
    } catch (error) {
        console.error('获取 Mock 数据失败:', error)
    }
})

const goToDetail = (id: number) => {
    router.push({ path: '/info/task-detail', query: { newsId: id.toString() } })
}
</script>

<template>
    <div class="news-page">
        <header class="custom-header">
            <div class="back-btn" @click="router.back()">
                <BackIcon />
            </div>
            <span class="header-title">小店快讯</span>
            <div class="placeholder"></div>
        </header>

        <main class="news-list">
            <div v-for="news in newsList" :key="news.id" class="news-card">
                <div class="card-top">
                    <div class="top-left">
                        <div class="icon-box" :style="{ background: news.iconGradient }">
                            <el-icon>
                                <component :is="news.icon" />
                            </el-icon>
                        </div>
                        <span class="category-tag" :style="{ backgroundColor: news.bgColor, color: news.themeColor }">
                            {{ news.tag }}
                        </span>
                    </div>
                    <span class="time-text">{{ news.displayTime }}</span>
                </div>
                <div class="card-body">
                    <h3 class="news-title">{{ news.title }}</h3>
                    <p class="news-desc">{{ news.content }}</p>
                </div>
            </div>

            <div class="end-status">
                <el-icon>
                    <CircleCheckFilled />
                </el-icon>
                <span>已经到底啦</span>
            </div>
        </main>
    </div>
</template>

<style scoped>
.news-page {
    background-color: #F4F9F7;
    min-height: 100vh;
}

.custom-header {
    background-color: #ffffff;
    height: 64px;
    padding: 0 16px;
    position: sticky;
    top: 0;
    z-index: 100;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(137, 190, 167, 0.15);
}

.header-title {
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #2D4F3F;
}

.back-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #ffffff;
    border: 1px solid #E8F2EE;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(137, 190, 167, 0.1);
    transition: all 0.2s ease;
}

.back-btn:active {
    transform: scale(0.92);
    background-color: #F4F9F7;
}

.back-btn :deep(.el-icon) {
    font-size: 20px;
    color: #2D4F3F;
    font-weight: bold;
}

.placeholder {
    width: 40px;
    height: 40px;
}

.news-list {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.news-card {
    background: #ffffff;
    border-radius: 20px;
    padding: 20px;
    box-shadow: 0 6px 16px rgba(137, 190, 167, 0.08);
    border: 1px solid rgba(137, 190, 167, 0.08);
    transition: all 0.3s ease;
    cursor: pointer;
}

.news-card:active {
    transform: scale(0.98);
    background-color: #FDFDFD;
}

.card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.top-left {
    display: flex;
    align-items: center;
    gap: 12px;
}

.icon-box {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 22px;
}

.category-tag {
    font-size: 12px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 8px;
}

.time-text {
    font-size: 13px;
    color: #A4C7B6;
    font-weight: 500;
}

.news-title {
    font-size: 18px;
    color: #2D4F3F;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.3;
}

.news-desc {
    font-size: 14px;
    color: #6B8C7E;
    line-height: 1.6;
    margin-bottom: 12px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.end-status {
    padding: 10px 0 30px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
    color: #A4C7B6;
    font-size: 12px;
}
</style>