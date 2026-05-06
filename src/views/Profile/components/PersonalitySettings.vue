<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
    HotWater,
    Food,
    HomeFilled,
    TakeawayBox,
    Van
} from '@element-plus/icons-vue'
import { ref, onMounted } from 'vue'
import BackIcon from '@/components/BackIcon.vue'

const router = useRouter()

const goBack = () => router.back()

onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
})

// 辣度等级（默认未选择）
const spiceLevel = ref('')

// 忌口建议（默认都未选择）
const dietaryRestrictions = ref([
    { name: '香菜', selected: false },
    { name: '洋葱', selected: false },
    { name: '生姜', selected: false },
    { name: '大蒜', selected: false },
    { name: '葱花', selected: false },
    { name: '花椒', selected: false }
])



// 服务偏好
const seatPreference = ref('')
const diningTime = ref('')
const specialService = ref('')
const foodNote = ref('')

// 就餐习惯
const diningHabit = ref('堂食')

// 打包时的餐具选择
const tablewareOption = ref('根据数量提供餐具')

// 保存偏好
const savePreferences = () => {
    // 这里可以添加保存逻辑
    console.log('保存偏好', {
        spiceLevel: spiceLevel.value,
        dietaryRestrictions: dietaryRestrictions.value.filter((item) => item.selected).map(item => item.name),
        seatPreference: seatPreference.value,
        diningTime: diningTime.value,
        specialService: specialService.value,
        foodNote: foodNote.value,
        diningHabit: diningHabit.value,
        tablewareOption: diningHabit.value === '打包' ? tablewareOption.value : ''
    })
    // 可以添加保存成功的提示
    alert('偏好保存成功！')
}
</script>

<template>
    <div class="personality-settings-page">
        <div class="header">
            <div class="back-btn" @click="goBack">
                <BackIcon />
            </div>
            <h1 class="title">个性偏好</h1>
            <div class="placeholder"></div>
        </div>

        <div class="content">
            <!-- 食味偏好 -->
            <div class="section">
                <div class="section-header">
                    <el-icon class="section-icon">
                        <HotWater />
                    </el-icon>
                    <h2 class="section-title">食味偏好</h2>
                </div>

                <div class="section-content">
                    <!-- 辣度选择 -->
                    <div class="setting-item">
                        <div class="setting-label">辣度选择</div>
                        <div class="spice-levels">
                            <button v-for="level in ['不辣', '微辣', '中辣', '重辣']" :key="level" class="spice-btn"
                                :class="{ active: spiceLevel === level }" @click="spiceLevel = level">
                                {{ level }}
                            </button>
                        </div>
                    </div>

                    <!-- 忌口选择 -->
                    <div class="setting-item">
                        <div class="setting-label">忌口选择</div>
                        <div class="allergy-items">
                            <button v-for="item in dietaryRestrictions" :key="item.name" class="allergy-btn"
                                :class="{ active: item.selected }" @click="item.selected = !item.selected">
                                {{ item.name }}
                                <span v-if="item.selected" class="remove-icon">×</span>
                                <span v-else class="add-icon">+</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 服务偏好 -->
            <div class="section">
                <div class="section-header">
                    <el-icon class="section-icon">
                        <Food />
                    </el-icon>
                    <h2 class="section-title">服务偏好</h2>
                </div>

                <div class="section-content">
                    <!-- 座位偏好 -->
                    <div class="setting-item">
                        <div class="setting-label">座位偏好</div>
                        <el-select v-model="seatPreference" placeholder="请选择" class="full-width-select">
                            <el-option label="靠窗位" value="靠窗位" />
                            <el-option label="安静角落" value="安静角落" />
                            <el-option label="多人圆桌" value="多人圆桌" />
                            <el-option label="吧台位" value="吧台位" />
                        </el-select>
                    </div>

                    <!-- 用餐时效 -->
                    <div class="setting-item">
                        <div class="setting-label">用餐时效</div>
                        <el-select v-model="diningTime" placeholder="请选择" class="full-width-select">
                            <el-option label="尽快上餐" value="尽快上餐" />
                            <el-option label="稍慢上餐（先上饮品）" value="稍慢上餐（先上饮品）" />
                            <el-option label="指定时间上餐" value="指定时间上餐" />
                        </el-select>
                    </div>

                    <!-- 特殊服务 -->
                    <div class="setting-item">
                        <div class="setting-label">特殊服务</div>
                        <el-select v-model="specialService" placeholder="请选择" class="full-width-select">
                            <el-option label="提供儿童餐具" value="提供儿童餐具" />
                            <el-option label="提供儿童座椅" value="提供儿童座椅" />
                            <el-option label="提供充电插座" value="提供充电插座" />
                            <el-option label="提供纸巾" value="提供纸巾" />
                            <el-option label="提供湿纸巾" value="提供湿纸巾" />
                        </el-select>
                    </div>

                    <!-- 餐品备注 -->
                    <div class="setting-item">
                        <div class="setting-label">餐品备注</div>
                        <el-input v-model="foodNote" placeholder="请输入餐品备注" class="full-width-input" />
                    </div>

                    <!-- 就餐习惯 -->
                    <div class="setting-item">
                        <div class="setting-label">就餐习惯</div>
                        <div class="dining-options">
                            <button class="dining-btn" :class="{ active: diningHabit === '堂食' }"
                                @click="diningHabit = '堂食'">
                                <el-icon>
                                    <HomeFilled />
                                </el-icon>
                                堂食
                            </button>
                            <button class="dining-btn" :class="{ active: diningHabit === '打包' }"
                                @click="diningHabit = '打包'">
                                <el-icon>
                                    <TakeawayBox />
                                </el-icon>
                                打包
                            </button>
                        </div>
                    </div>

                    <!-- 打包时的餐具选择 -->
                    <div v-if="diningHabit === '打包'" class="setting-item">
                        <div class="setting-label">选择餐具</div>
                        <el-select v-model="tablewareOption" placeholder="请选择" class="full-width-select tableware-select">
                            <el-option label="不需要餐具" value="不需要餐具" />
                            <el-option label="根据需求量提供餐具" value="根据需求量提供餐具" />
                            <el-option label="1份" value="1份" />
                            <el-option label="2份" value="2份" />
                            <el-option label="3份" value="3份" />
                            <el-option label="4份" value="4份" />
                            <el-option label="5份" value="5份" />
                        </el-select>
                    </div>
                </div>
            </div>

            <!-- 保存按钮 -->
            <div class="save-section">
                <button class="save-btn" @click="savePreferences">
                    保存我的偏好
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.personality-settings-page {
    --primary: #7FB8A3;
    --secondary: #A8D9C8;
    --accent-pink: #E8A87C;
    background-color: #F5FAF8;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.header {
    position: sticky;
    top: 0;
    display: flex;
    align-items: center;
    height: 80px;
    padding: 0 24px;
    background-color: #ffffff;
    z-index: 10;
    border-bottom: 1px solid rgba(163, 205, 187, 0.15);
}

.placeholder {
    width: 48px;
    margin-left: 24px;
}

.back-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #ffffff;
    border: 1px solid rgba(163, 205, 187, 0.3);
    box-shadow: 0 2px 8px rgba(163, 205, 187, 0.1);
    cursor: pointer;
    transition: all 0.2s ease;
    margin-right: 24px;
}

.back-btn:active {
    transform: scale(0.92);
    background-color: #F4F9F7;
}

.back-btn :deep(.back-icon) {
    font-size: 22px;
    color: #1a202c;
    font-weight: bold;
}

.title {
    flex: 1;
    text-align: center;
    font-size: 24px;
    font-weight: 800;
    color: #1a202c;
    letter-spacing: 1px;
}

.content {
    flex: 1;
    padding: 20px;
}

.section {
    background-color: white;
    border-radius: 12px;
    margin-bottom: 20px;
    box-shadow: 0 4px 12px rgba(146, 141, 168, 0.06);
    overflow: hidden;
}

.section-header {
    padding: 15px 20px;
    border-bottom: 1px solid rgba(146, 141, 168, 0.1);
    display: flex;
    align-items: center;
    gap: 10px;
}

.section-icon {
    color: var(--primary);
    font-size: 20px;
}

.section-title {
    font-size: 16px;
    font-weight: bold;
    color: #333;
    margin: 0;
}

.section-subtitle {
    font-size: 12px;
    color: #999;
    text-transform: uppercase;
}

.section-content {
    padding: 20px;
}

.setting-item {
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.setting-label {
    font-size: 14px;
    color: #333;
    font-weight: 500;
    flex: 0 0 100px;
}

.setting-label.with-icon {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 0 0 120px;
}

.leaf-icon {
    color: var(--secondary);
    font-size: 16px;
}

/* 辣度等级 */
.spice-levels {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
}

.spice-btn {
    padding: 8px 16px;
    border: 1px solid #e0e0e0;
    border-radius: 20px;
    background-color: white;
    font-size: 14px;
    color: #666;
    cursor: pointer;
    transition: all 0.3s ease;
}

.spice-btn:hover {
    border-color: var(--primary);
    color: var(--primary);
}

.spice-btn.active {
    background-color: var(--primary);
    color: white;
    border-color: var(--primary);
    box-shadow: 0 2px 8px rgba(146, 141, 168, 0.2);
}

/* 忌口选择 */
.allergy-items {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}

.allergy-btn {
    padding: 8px 16px;
    border: 1px solid #e0e0e0;
    border-radius: 20px;
    background-color: white;
    font-size: 14px;
    color: #666;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 5px;
    padding-right: 0;
    margin-right: 20px;
}

.allergy-btn:hover {
    border-color: var(--accent-pink);
    color: var(--accent-pink);
}

.allergy-btn.active {
    background-color: rgba(184, 139, 141, 0.08);
    color: var(--accent-pink);
    border-color: var(--accent-pink);
    padding-right: 0;
    margin-right: 20px;
}

.remove-icon {
    font-size: 16px;
    font-weight: bold;
}

.add-icon {
    font-size: 16px;
    font-weight: bold;
    opacity: 0.5;
}

/* 环保用餐开关 */
:deep(.el-switch) {
    margin-top: -5px;
}

:deep(.el-switch.is-checked .el-switch__core) {
    background-color: var(--primary) !important;
    border-color: var(--primary) !important;
}

/* 下拉列表 */
.full-width-select {
    width: 100%;
}

/* 输入框 */
.full-width-input {
    width: 100%;
}

/* 餐具选择 */
.tableware-options {
    flex: 1;
    display: flex;
    gap: 20px;
}

/* 餐具下拉列表限制高度 */
:deep(.tableware-select .el-select-dropdown) {
    max-height: 120px;
}

:deep(.el-radio) {
    margin-right: 0;
    margin-bottom: 0;
}

/* 就餐习惯 */
.dining-options {
    flex: 1;
    display: flex;
    gap: 15px;
}

.dining-btn {
    flex: 1;
    padding: 12px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    background-color: white;
    font-size: 14px;
    color: #666;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
}

.dining-btn:hover {
    border-color: var(--primary);
    color: var(--primary);
}

.dining-btn.active {
    background-color: var(--primary);
    color: white;
    border-color: var(--primary);
    box-shadow: 0 4px 12px rgba(146, 141, 168, 0.2);
}

/* 保存按钮 */
.save-section {
    margin-top: 30px;
    margin-bottom: 20px;
}

.save-btn {
    width: 100%;
    padding: 15px;
    background-color: var(--accent-pink);
    color: white;
    border: none;
    border-radius: 25px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(184, 139, 141, 0.2);
}

.save-btn:hover {
    background-color: #A67B7D;
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(184, 139, 141, 0.3);
}

.save-btn:active {
    transform: translateY(0);
}

:deep(.el-select .el-input.is-focus .el-input__wrapper) {
    box-shadow: 0 0 0 1px var(--primary) inset !important;
}

:deep(.el-select-dropdown__item.selected) {
    color: var(--primary) !important;
}

:deep(.el-radio__input.is-checked .el-radio__inner) {
    border-color: var(--primary) !important;
    background: var(--primary) !important;
}

:deep(.el-radio__input.is-checked + .el-radio__label) {
    color: var(--primary) !important;
}
</style>