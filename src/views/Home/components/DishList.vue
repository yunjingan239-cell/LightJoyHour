<script setup lang="ts">
import { ref } from 'vue'
import type { Dish } from '@/types'
import { UserRole } from '@/types'
import LazyImage from '@/components/LazyImage.vue'
import { Delete } from '@element-plus/icons-vue'

defineProps<{
  filteredDishes: Dish[]
  quantities: Record<number, number>
  currentRole?: UserRole
}>()

const emit = defineEmits<{
  (e: 'inc', id: number): void
  (e: 'dec', id: number): void
  (e: 'openDetail', dish: Dish): void
  (e: 'edit', dish: Dish): void
}>()

const formatMoney = (v: number) => `¥${v.toFixed(0)}`

const handleDishClick = (dish: Dish) => {
  emit('openDetail', dish)
}

const isMerchant = (role?: UserRole) => role === UserRole.MERCHANT

const showConfirm = ref(false)
const pendingDecId = ref<number | null>(null)

const handleDecClick = (id: number) => {
  pendingDecId.value = id
  showConfirm.value = true
}

const handleConfirmAction = () => {
  if (pendingDecId.value !== null) {
    emit('dec', pendingDecId.value)
  }
  showConfirm.value = false
  pendingDecId.value = null
}

const closeConfirm = () => {
  showConfirm.value = false
  pendingDecId.value = null
}
</script>

<template>
  <div class="section">
    <div class="list">
      <div v-for="d in filteredDishes" :key="d.id" class="item" :class="{ 'merchant-item': isMerchant(currentRole) }" @click="handleDishClick(d)">
        <LazyImage 
          class="item-img" 
          :src="d.image" 
          :alt="d.name" 
          width="72px" 
          height="72px"
        />
        <div class="item-info">
          <div class="item-name">{{ d.name }}</div>
          <div class="item-bottom">
            <div class="item-price">
              <span class="price">{{ formatMoney(d.price) }}</span>
              <span class="unit">/份</span>
            </div>
            <div class="stepper">
              <!-- 用户身份：显示购物车操作和收藏 -->
              <template v-if="!isMerchant(currentRole)">
                <button v-if="(quantities[d.id] || 0) > 0" class="step-btn" @click.stop="emit('dec', d.id)">-</button>
                <span v-if="(quantities[d.id] || 0) > 0" class="count">{{ quantities[d.id] }}</span>
                <button class="add-btn" @click.stop="emit('inc', d.id)">+</button>
              </template>
              <!-- 商家身份：显示编辑按钮和减号 -->
              <template v-else>
                <div class="merchant-actions">
                  <button class="step-btn merchant-btn" @click.stop="handleDecClick(d.id)">-</button>
                  <button class="edit-btn" @click.stop="emit('edit', d)">编辑</button>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <Transition name="smooth-pop">
    <div v-if="showConfirm" class="overlay-mask" @click="closeConfirm">
      <div class="popup-card confirm-card" @click.stop>
        <div class="confirm-icon-box">
          <el-icon>
            <Delete />
          </el-icon>
        </div>
        <h3 class="popup-title">确认删除这道菜品？</h3>
        <p class="popup-body">删除后该内容将无法恢复，请谨慎操作。</p>
        <div class="confirm-actions">
          <button class="btn-secondary" @click="closeConfirm">取消</button>
          <button class="btn-primary" @click="handleConfirmAction">确定执行</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.section {
  padding: 4px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.item {
  display: flex;
  gap: 14px;
  align-items: center;
  background: var(--bg-white);
  padding: 12px 16px;
  border-radius: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(207, 167, 181, 0.05);
}

.item:active {
  transform: scale(0.98);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.item-img {
  width: 72px;
  height: 72px;
  border-radius: 14px;
  object-fit: cover;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 15px;
  font-weight: 700;
  color: #2D3E4F;
}

.item-bottom {
  margin-top: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-price {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.price {
  color: #CFA7B5;
  font-weight: 900;
  font-size: 16px;
}

.unit {
  color: #b1b5bd;
  font-size: 12px;
}

.stepper {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 56px;
  justify-content: flex-end;
}

.step-btn,
.add-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  font-size: 18px;
  line-height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: all 0.2s ease;
}

.step-btn {
  background: #F5F5F5;
  color: #666;
}

.step-btn:active {
  background: #E8E8E8;
}

.add-btn {
  background: linear-gradient(135deg, #E8C4CF 0%, #CFA7B5 100%);
  color: var(--bg-white);
  box-shadow: 0 2px 8px rgba(207, 167, 181, 0.3);
}

.add-btn:active {
  transform: scale(0.95);
}

.favorite-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  font-size: 18px;
  line-height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: all 0.2s ease;
  background: #FFF5F5;
  color: #E57B7B;
}

.favorite-btn:active {
  transform: scale(0.95);
}

/* 商家模式按钮样式 */
.merchant-btn {
  background: linear-gradient(135deg, #E8C4CF 0%, #CFA7B5 100%);
  color: var(--bg-white);
  box-shadow: 0 2px 8px rgba(207, 167, 181, 0.3);
}

.merchant-btn:active {
  transform: scale(0.95);
}

.merchant-item {
  position: relative;
}

.merchant-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
}

.edit-btn {
  padding: 4px 12px;
  border-radius: 14px;
  border: 1px solid #CFA7B5;
  background: var(--bg-white);
  color: #CFA7B5;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.edit-btn:active {
  background: #F5F0F2;
}

.count {
  min-width: 18px;
  text-align: center;
  font-size: 13px;
  color: #2D3E4F;
  font-weight: 600;
}

.overlay-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.popup-card {
  background: white;
  width: 85%;
  max-width: 320px;
  border-radius: 20px;
  padding: 28px 24px;
  text-align: center;
}

.confirm-card .popup-title {
  font-size: 17px;
  font-weight: 700;
  color: #2D3E4F;
  margin: 0 0 8px;
}

.confirm-card .popup-body {
  font-size: 14px;
  color: #6B8C7E;
  margin: 0 0 24px;
  line-height: 1.5;
}

.confirm-icon-box {
  width: 56px;
  height: 56px;
  background: #FFF0F0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.confirm-icon-box .el-icon {
  font-size: 28px;
  color: #E57B7B;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.confirm-actions button {
  flex: 1;
  padding: 12px 20px;
  border-radius: 24px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary {
  background: #F5F5F5;
  color: #666;
}

.btn-secondary:active {
  background: #E8E8E8;
}

.btn-primary {
  background: linear-gradient(135deg, #E8C4CF 0%, #CFA7B5 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(207, 167, 181, 0.3);
}

.btn-primary:active {
  transform: scale(0.98);
}

.smooth-pop-enter-active,
.smooth-pop-leave-active {
  transition: opacity 0.3s ease;
}

.smooth-pop-enter-active .popup-card,
.smooth-pop-leave-active .popup-card {
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease;
}

.smooth-pop-enter-from .popup-card {
  opacity: 0;
  transform: scale(0.9);
}

.smooth-pop-leave-to .popup-card {
  opacity: 0;
  transform: scale(0.9);
}

.smooth-pop-enter-from,
.smooth-pop-leave-to {
  opacity: 0;
}
</style>
