// src/api/move/payment.ts
export interface PaymentRequest {
  items: Array<{
    id: number
    name: string
    price: number
    quantity: number
  }>
  totalPrice: number
  takeMode: 'dineIn' | 'takeAway'
  note: string
  payMethod: 'wechat' | 'alipay'
  reservationTime?: string
}

export interface PaymentResponse {
  code: number
  message: string
  data: {
    orderId: string
    payStatus: 'success' | 'failed'
    payTime: string
    amount: number
  }
}

export const createPayment = async (paymentData: PaymentRequest): Promise<PaymentResponse> => {
  const response = await fetch('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/payment/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(paymentData)
  })
  return await response.json()
}
