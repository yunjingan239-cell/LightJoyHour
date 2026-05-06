<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { ElIcon } from 'element-plus'
import { Clock } from '@element-plus/icons-vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

// 当前显示的状态
const showPicker = ref(false)
const activeTab = ref<'date' | 'time'>('date')

// 日期相关
const currentDate = ref(new Date())
const selectedDate = ref(new Date())
const selectedTime = ref({ hour: new Date().getHours(), minute: 0 })

// 计算当月日历
const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  const days: { date: Date; isCurrentMonth: boolean; isToday: boolean; isSelected: boolean; isPast: boolean }[] = []
  
  // 上月空白日期
  const startDay = firstDay.getDay()
  for (let i = startDay - 1; i >= 0; i--) {
    const d = new Date(year, month, -i)
    days.push({
      date: d,
      isCurrentMonth: false,
      isToday: false,
      isSelected: false,
      isPast: d.getTime() < new Date(new Date().toDateString()).getTime()
    })
  }
  
  // 当月日期
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const d = new Date(year, month, i)
    const today = new Date()
    days.push({
      date: d,
      isCurrentMonth: true,
      isToday: d.toDateString() === today.toDateString(),
      isSelected: d.toDateString() === selectedDate.value.toDateString(),
      isPast: d.getTime() < new Date(new Date().toDateString()).getTime()
    })
  }
  
  // 下月空白日期
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, month + 1, i)
    days.push({
      date: d,
      isCurrentMonth: false,
      isToday: false,
      isSelected: false,
      isPast: false
    })
  }
  
  return days
})

// 可用的小时（营业时间：9:00 - 21:00）
const availableHours = computed(() => {
  const hours = []
  const currentHour = new Date().getHours()
  const isToday = selectedDate.value.toDateString() === new Date().toDateString()
  const businessStart = 9
  const businessEnd = 23
  
  for (let i = businessStart; i <= businessEnd; i++) {
    if (isToday && i < currentHour) continue
    hours.push(i)
  }
  return hours
})

// 检查是否在营业时间内（超过23点显示超出营业时间）
const isBusinessHours = computed(() => {
  const hour = selectedTime.value.hour
  return hour >= 9 && hour <= 23
})

// 分钟选项
const minutes = computed(() => {
  const mins = []
  for (let i = 0; i < 60; i += 15) {
    mins.push(i)
  }
  return mins
})

// 格式化时间
const formattedTime = computed(() => {
  const h = selectedTime.value.hour.toString().padStart(2, '0')
  const m = selectedTime.value.minute.toString().padStart(2, '0')
  return `${h}:${m}`
})

// 格式化日期
const formattedDate = computed(() => {
  const y = selectedDate.value.getFullYear()
  const m = (selectedDate.value.getMonth() + 1).toString().padStart(2, '0')
  const d = selectedDate.value.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${d}`
})

// 显示的值
const displayValue = computed(() => {
  if (!props.modelValue) return '请选择预定时间'
  return props.modelValue
})

// 切换月份
const prevMonth = () => {
  const d = new Date(currentDate.value)
  d.setMonth(d.getMonth() - 1)
  currentDate.value = d
}

const nextMonth = () => {
  const d = new Date(currentDate.value)
  d.setMonth(d.getMonth() + 1)
  currentDate.value = d
}

// 选择日期
const selectDate = (day: { date: Date; isPast: boolean }) => {
  if (day.isPast) return
  selectedDate.value = day.date
}

// 选择小时
const selectHour = (hour: number) => {
  selectedTime.value.hour = hour
}

// 选择分钟
const selectMinute = (minute: number) => {
  selectedTime.value.minute = minute
}

// 打开选择器
const openPicker = () => {
  showPicker.value = true
}

// 关闭选择器
const closePicker = () => {
  showPicker.value = false
}

// 确认选择
const confirmSelection = () => {
  const datetime = `${formattedDate.value} ${formattedTime.value}`
  emit('update:modelValue', datetime)
  closePicker()
}

// 清除选择
const clearSelection = () => {
  emit('update:modelValue', '')
}

// 监听外部值变化
watch(() => props.modelValue, (val) => {
  if (val) {
    const [datePart, timePart] = val.split(' ')
    if (datePart) {
      const [y, m, d] = datePart.split('-').map(Number)
      selectedDate.value = new Date(y, m - 1, d)
    }
    if (timePart) {
      const [h, min] = timePart.split(':').map(Number)
      selectedTime.value = { hour: h, minute: min }
    }
  }
})

onMounted(() => {
  const now = new Date()
  selectedDate.value = now
  
  let hour = now.getHours()
  // 如果当前时间不在营业时间内，默认设置为12点
  if (hour < 9 || hour > 21) {
    hour = 12
  }
  
  selectedTime.value = { 
    hour: hour, 
    minute: Math.ceil(now.getMinutes() / 15) * 15 % 60 
  }
})
</script>

<template>
  <div class="mobile-date-time-picker">
    <!-- 输入框 -->
    <div class="picker-input" @click="openPicker">
      <ElIcon class="picker-icon"><Clock /></ElIcon>
      <span class="picker-value">{{ displayValue }}</span>
      <span v-if="modelValue" class="picker-clear" @click.stop="clearSelection">✕</span>
    </div>
    
    <!-- 选择器弹窗 -->
    <Transition name="picker-modal">
      <div v-if="showPicker" class="picker-modal" @click="closePicker">
        <Transition name="picker-content">
          <div v-if="showPicker" class="picker-content" @click.stop>
            <!-- 头部 -->
            <div class="picker-header">
              <button class="picker-close" @click="closePicker">✕</button>
              <span class="picker-title">选择预定时间</span>
              <button class="picker-confirm" @click="confirmSelection">确定</button>
            </div>
            
            <!-- 标签切换 -->
            <div class="picker-tabs">
              <button 
                class="tab-btn" 
                :class="{ active: activeTab === 'date' }"
                @click="activeTab = 'date'"
              >
                选择日期
              </button>
              <button 
                class="tab-btn" 
                :class="{ active: activeTab === 'time' }"
                @click="activeTab = 'time'"
              >
                选择时间
              </button>
            </div>
            
            <!-- 日期选择 -->
            <Transition name="fade" mode="out-in">
              <div v-if="activeTab === 'date'" class="date-panel" key="date">
                <!-- 年月显示 -->
                <div class="month-nav">
                  <button class="nav-btn" @click="prevMonth">‹</button>
                  <span class="month-title">
                    {{ currentDate.getFullYear() }}年{{ currentDate.getMonth() + 1 }}月
                  </span>
                  <button class="nav-btn" @click="nextMonth">›</button>
                </div>
                
                <!-- 星期标题 -->
                <div class="week-header">
                  <span>日</span>
                  <span>一</span>
                  <span>二</span>
                  <span>三</span>
                  <span>四</span>
                  <span>五</span>
                  <span>六</span>
                </div>
                
                <!-- 日期网格 -->
                <div class="days-grid">
                  <button 
                    v-for="(day, index) in calendarDays" 
                    :key="index"
                    class="day-btn"
                    :class="{
                      'other-month': !day.isCurrentMonth,
                      'today': day.isToday,
                      'selected': day.isSelected,
                      'past': day.isPast
                    }"
                    @click="selectDate(day)"
                  >
                    {{ day.date.getDate() }}
                  </button>
                </div>
              </div>
              
              <!-- 时间选择 -->
              <div v-else class="time-panel" key="time">
                <div class="time-selector">
                  <!-- 小时选择 -->
                  <div class="time-column">
                    <span class="column-label">小时</span>
                    <div class="time-scroll">
                      <button 
                        v-for="hour in availableHours" 
                        :key="hour"
                        class="time-btn"
                        :class="{ active: selectedTime.hour === hour }"
                        @click="selectHour(hour)"
                      >
                        {{ hour.toString().padStart(2, '0') }}
                      </button>
                    </div>
                  </div>
                  
                  <span class="time-separator">:</span>
                  
                  <!-- 分钟选择 -->
                  <div class="time-column">
                    <span class="column-label">分钟</span>
                    <div class="time-scroll">
                      <button 
                        v-for="minute in minutes" 
                        :key="minute"
                        class="time-btn"
                        :class="{ active: selectedTime.minute === minute }"
                        @click="selectMinute(minute)"
                      >
                        {{ minute.toString().padStart(2, '0') }}
                      </button>
                    </div>
                  </div>
                </div>
                
                <!-- 当前选择显示 -->
                <div class="time-preview" :class="{ 'invalid': !isBusinessHours }">
                  <span>当前选择:</span>
                  <span class="preview-time">{{ isBusinessHours ? (formattedDate + ' ' + formattedTime) : '超出营业时间' }}</span>
                </div>
              </div>
            </Transition>
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.mobile-date-time-picker {
  width: 100%;
}

.picker-input {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: all 0.2s ease;
}

.picker-input:hover {
  border-color: #8BC48B;
  box-shadow: 0 0 0 2px rgba(139, 196, 139, 0.1);
}

.picker-icon {
  margin-right: 8px;
  font-size: 18px;
  color: #8BC48B;
}

.picker-value {
  flex: 1;
  color: #999;
}

.picker-value:not(:empty) {
  color: #333;
}

.picker-clear {
  color: #ccc;
  font-size: 16px;
  padding: 4px;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.picker-clear:hover {
  color: #999;
  background: #f5f5f5;
}

/* 弹窗动画 */
.picker-modal-enter-active,
.picker-modal-leave-active {
  transition: opacity 0.3s ease;
}

.picker-modal-enter-from,
.picker-modal-leave-to {
  opacity: 0;
}

.picker-content-enter-active {
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.picker-content-leave-active {
  transition: all 0.25s ease;
}

.picker-content-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.picker-content-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* 弹窗遮罩 */
.picker-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
}

.picker-content {
  width: 100%;
  max-width: 480px;
  background: #ffffff;
  border-radius: 20px 20px 0 0;
  padding-bottom: env(safe-area-inset-bottom);
  max-height: 85vh;
  overflow-y: auto;
}

/* 头部 */
.picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.picker-close,
.picker-confirm {
  height: 40px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 20px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.picker-close:hover {
  background: #f5f5f5;
}

.picker-confirm {
  color: #8BC48B;
  font-weight: 600;
}

.picker-confirm:hover {
  background: rgba(139, 196, 139, 0.1);
}

.picker-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

/* 标签切换 */
.picker-tabs {
  display: flex;
  margin: 16px 20px;
  background: #f5f5f5;
  border-radius: 12px;
  padding: 4px;
}

.tab-btn {
  flex: 1;
  padding: 10px;
  border: none;
  background: transparent;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #999;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background: #ffffff;
  color: #8BC48B;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* 日期面板 */
.date-panel {
  padding: 0 20px 20px;
}

.month-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.nav-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  font-size: 20px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  background: #e8e8e8;
}

.month-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.week-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 8px;
}

.week-header span {
  text-align: center;
  font-size: 12px;
  color: #999;
  padding: 8px 0;
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day-btn {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 50%;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: all 0.2s ease;
}

.day-btn.other-month {
  color: #ccc;
}

.day-btn.today {
  background: rgba(139, 196, 139, 0.1);
  color: #8BC48B;
}

.day-btn.selected {
  background: #8BC48B;
  color: #ffffff;
}

.day-btn.past {
  color: #ccc;
  cursor: not-allowed;
}

.day-btn:not(.past):not(.other-month):hover {
  background: #f0f0f0;
}

/* 时间面板 */
.time-panel {
  padding: 0 20px 20px;
}

.time-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.time-column {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.column-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 12px;
}

.time-scroll {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 16px;
  height: 200px;
  overflow-y: auto;
  width: 80px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.time-scroll::-webkit-scrollbar {
  display: none;
}

.time-btn {
  width: 60px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: #ffffff;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.time-btn.active {
  background: #8BC48B;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(139, 196, 139, 0.3);
}

.time-btn:hover:not(.active) {
  background: #f0f0f0;
}

.time-separator {
  font-size: 24px;
  font-weight: 300;
  color: #ccc;
}

.time-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
  padding: 12px;
  background: rgba(139, 196, 139, 0.1);
  border-radius: 12px;
}

.time-preview span {
  font-size: 14px;
  color: #666;
}

.preview-time {
  font-weight: 600;
  color: #8BC48B;
}

.time-preview.invalid {
  background: rgba(245, 108, 108, 0.1);
}

.time-preview.invalid .preview-time {
  color: #F56C6C;
}

/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式 */
@media (max-width: 480px) {
  .picker-content {
    border-radius: 16px 16px 0 0;
  }
  
  .time-btn {
    width: 50px;
    height: 40px;
    font-size: 14px;
  }
}
</style>