<script setup lang="ts">
interface Props {
  totalPrice?: number
  onCallMerchant: () => void
  formatMoney: (v: number) => string
}

defineProps<Props>()
</script>

<template>
  <div class="contact-section">
    <button class="contact-btn" @click="onCallMerchant">
      致电商家
    </button>
    <div class="actual-payment">
      <span>实付</span>
      <span class="payment-amount">{{ formatMoney(totalPrice || 0) }}</span>
    </div>
  </div>
</template>

<style scoped>
.contact-section {
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  margin-bottom: 8px;
}

.contact-btn {
  padding: 8px 20px;
  border: 1px solid #ebcadd;
  border-radius: 20px;
  background: #ffffff;
  color: rgb(207, 167, 181);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.actual-payment {
  display: flex;
  align-items: center;
  gap: 8px;
}

.actual-payment span:first-child {
  font-size: 14px;
  color: #8b8e94;
}

.payment-amount {
  font-size: 18px;
  font-weight: 800;
  color: rgb(207, 167, 181);
}
</style>