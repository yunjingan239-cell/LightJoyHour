import request from '@/utils/request'

// 获取未选择预定时间提示信息
export const getMissingReservationTimeMessage = () => {
  return request.get('/payment/message/missing-reservation')
}

// 通用提示信息 API
export const getPaymentMessage = (type: 'missing_reservation') => {
  const mockData = {
    missing_reservation: {
      url: '/payment/message/missing-reservation',
      method: 'GET', 
      description: '获取缺少预定时间时的提示信息'
    }
  }
  
  return request.get(mockData[type].url) as any
}
