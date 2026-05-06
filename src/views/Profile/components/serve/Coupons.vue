<script setup lang="ts">
import { useRouter } from 'vue-router'
import { onMounted, ref } from 'vue'
import BackIcon from '@/components/BackIcon.vue'
import { getCouponList, type CouponItem } from '@/api/move/coupon'

const router = useRouter()
const couponList = ref<CouponItem[]>([])
const loading = ref(true)

// 颜色转换工具函数
const hexToRgba = (hex: string, alpha: number) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// 获取优惠券数据
const fetchCoupons = async () => {
  console.log('开始获取优惠券数据...')
  console.log('环境变量:', import.meta.env.VITE_APP_SERVICE_URL)
  console.log('Base API:', import.meta.env.VITE_APP_BASE_API)
  
  try {
    const response = await getCouponList()
    console.log('API响应:', response)
    
    // 处理Mock接口返回的数据结构: {code: 200, message: "获取成功", data: {coupons: [...]}}
    if (response.data && response.data.coupons && Array.isArray(response.data.coupons)) {
      // 转换Mock数据格式到我们的组件格式
      couponList.value = response.data.coupons.map((coupon: any) => ({
        id: coupon.id,
        price: coupon.discountAmount || coupon.maxDiscountAmount || 0,
        condition: coupon.conditionAmount > 0 ? `满${coupon.conditionAmount}元可用` : '无门槛',
        title: coupon.name,
        validUntil: coupon.validEndTime ? coupon.validEndTime.split(' ')[0] : '2024-12-31',
        status: coupon.status || 'available',
        color: coupon.color || '#B88B8D' // 添加颜色属性，默认为现有颜色
      }))
      console.log('获取到优惠券数据:', couponList.value)
    } else if (response.data && Array.isArray(response.data)) {
      couponList.value = response.data
      console.log('获取到优惠券数据(直接数组):', couponList.value)
    } else if (response && Array.isArray(response)) {
      // 有些mock服务直接返回数组
      couponList.value = response
      console.log('获取到优惠券数据(直接数组):', couponList.value)
    } else {
      console.log('数据格式不符，使用模拟数据')
      // 如果接口数据格式不符，使用模拟数据
      couponList.value = [
        {
          id: 1,
          price: 10,
          condition: '满50元可用',
          title: '全场通用减脂餐券',
          validUntil: '2024-12-31',
          status: 'available',
          color: '#B88B8D'
        },
        {
          id: 2,
          price: 20,
          condition: '满100元可用',
          title: '全场通用减脂餐券',
          validUntil: '2024-12-31',
          status: 'available',
          color: '#B88B8D'
        }
      ]
    }
  } catch (error) {
    console.error('获取优惠券数据失败:', error)
    console.log('使用模拟数据')
    // 接口失败时使用模拟数据
    couponList.value = [
      {
        id: 1,
        price: 10,
        condition: '满50元可用',
        title: '全场通用减脂餐券',
        validUntil: '2024-12-31',
        status: 'available',
        color: '#B88B8D'
      }
    ]
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  fetchCoupons()
})

// 使用优惠券，跳转到点餐页面
const handleUseCoupon = () => {
  router.push('/home')
}
</script>

<template>
    <div class="sub-page">
        <div class="header">
            <div class="back-btn" @click="router.back()">
                <BackIcon />
            </div>
            <h1 class="title">优惠券</h1>
            <div class="placeholder"></div>
        </div>
        <div class="content">
            <!-- 加载状态 -->
            <div v-if="loading" class="loading-container">
                <div class="loading-text">加载中...</div>
            </div>
            
            <!-- 优惠券列表 -->
            <div v-else-if="couponList.length > 0">
                <div 
                    v-for="coupon in couponList" 
                    :key="coupon.id" 
                    class="coupon-item"
                >
                    <div class="coupon-left" :style="{ backgroundColor: hexToRgba(coupon.color, 0.08), color: coupon.color, borderColor: hexToRgba(coupon.color, 0.25) }">
                        <div class="price">¥<span>{{ coupon.price }}</span></div>
                        <div class="condition">{{ coupon.condition }}</div>
                    </div>
                    <div class="coupon-right">
                        <div class="c-title">{{ coupon.title }}</div>
                        <div class="c-time">有效期至: {{ coupon.validUntil }}</div>
                        <el-button 
                            type="danger" 
                            size="small" 
                            round 
                            class="use-btn"
                            :disabled="coupon.status !== 'available'"
                            :style="{ 
                              backgroundColor: coupon.status === 'available' ? coupon.color : '#ccc', 
                              borderColor: coupon.status === 'available' ? coupon.color : '#ccc',
                              boxShadow: coupon.status === 'available' ? `0 4px 12px ${hexToRgba(coupon.color, 0.2)}` : 'none'
                            }"
                            @click="handleUseCoupon"
                        >
                            {{ coupon.status === 'available' ? '立即使用' : 
                               coupon.status === 'used' ? '已使用' : '已过期' }}
                        </el-button>
                    </div>
                </div>
            </div>
            
            <!-- 空状态 -->
            <div v-else class="empty-container">
                <div class="empty-text">暂无优惠券</div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.sub-page {
    min-height: 100vh;
    background: #F4F9F7;
}

.header {
    position: sticky;
    top: 0;
    display: flex;
    align-items: center;
    height: 64px;
    padding: 0 16px;
    background-color: #ffffff;
    z-index: 10;
    border-bottom: 1px solid rgba(163, 205, 187, 0.15);
}

.placeholder {
    width: 40px;
    margin-left: 16px;
}

.back-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #ffffff;
    border: 1px solid rgba(163, 205, 187, 0.3);
    box-shadow: 0 2px 8px rgba(163, 205, 187, 0.1);
    cursor: pointer;
    transition: all 0.2s ease;
    margin-right: 16px;
}

.back-btn:active {
    transform: scale(0.92);
    background-color: #F4F9F7;
}

.back-btn :deep(.back-icon) {
    font-size: 20px;
    color: #1a202c;
    font-weight: bold;
}

.title {
    flex: 1;
    text-align: center;
    font-size: 19px;
    font-weight: 800;
    color: #1a202c;
    letter-spacing: 0.5px;
}

.content {
    padding: 15px;
}

.coupon-item {
    display: flex;
    background: white;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 15px;
    box-shadow: 0 4px 12px rgba(163, 205, 187, 0.15);
}

.coupon-left {
    background: rgba(184, 139, 141, 0.08);
    color: #B88B8D;
    width: 100px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 20px 10px;
    border-right: 2px dashed rgba(184, 139, 141, 0.25);
}

.coupon-left .price {
    font-size: 16px;
    font-weight: bold;
}

.coupon-left .price span {
    font-size: 28px;
}

.coupon-left .condition {
    font-size: 11px;
    margin-top: 5px;
}

.coupon-right {
    flex: 1;
    padding: 15px;
    display: flex;
    flex-direction: column;
    position: relative;
}

.c-title {
    font-weight: bold;
    font-size: 15px;
    color: #333;
    margin-bottom: 8px;
}

.c-time {
    font-size: 11px;
    color: #999;
}

.use-btn {
    position: absolute;
    right: 15px;
    bottom: 15px;
}

:deep(.el-button--danger) {
    background-color: #B88B8D !important;
    border-color: #B88B8D !important;
    color: #ffffff !important;
    box-shadow: 0 4px 12px rgba(184, 139, 141, 0.2) !important;
}

:deep(.el-button--danger:hover),
:deep(.el-button--danger:focus),
:deep(.el-button--danger:active) {
    background-color: #A67B7D !important;
    border-color: #A67B7D !important;
    color: #ffffff !important;
}

/* 加载状态样式 */
.loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 200px;
}

.loading-text {
    color: #999;
    font-size: 14px;
}

/* 空状态样式 */
.empty-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 200px;
}

.empty-text {
    color: #999;
    font-size: 14px;
}
</style>