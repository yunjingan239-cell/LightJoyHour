import { defineStore } from 'pinia'
import { ref } from 'vue'
import { normalizeOrderRecord } from '@/utils/orderNormalize'

interface OrderItem {
  id: number
  name: string
  price: number
  quantity: number
  image?: string
}

interface OrderData {
  orderId: string
  items: OrderItem[]
  totalPrice: number
  tableName?: string
  orderTime?: string
  paymentTime?: string
  reservationTime?: string
  status: string
  merchantName?: string
  remark?: string
}

interface OrderInfo {
  tableId?: string
  tableName?: string
  diners?: number
  remark?: string
}

export const useOrderStore = defineStore('order', () => {
  // 状态
  const orders = ref<any[]>([])
  const currentOrder = ref<OrderData | null>(null)
  const orderInfo = ref<OrderInfo | null>(null)

  // 方法
  const setOrders = (orderList: any[]) => {
    orders.value = orderList.map((o) => normalizeOrderRecord(o))
    saveOrdersToStorage()
  }

  const setCurrentOrder = (order: OrderData) => {
    currentOrder.value = order
    saveCurrentOrderToStorage()
  }

  const setOrderInfo = (info: OrderInfo) => {
    orderInfo.value = info
    saveOrderInfoToStorage()
  }

  const clearCurrentOrder = () => {
    currentOrder.value = null
    localStorage.removeItem('currentOrder')
  }

  const clearOrderInfo = () => {
    orderInfo.value = null
    localStorage.removeItem('orderInfo')
  }

  const addOrder = (order: any) => {
    orders.value.unshift(normalizeOrderRecord(order))
    saveOrdersToStorage()
  }

  const updateOrderStatus = (orderId: string, status: string) => {
    const orderIndex = orders.value.findIndex(
      (order: any) => String(order.orderId) === orderId || String(order.id) === orderId
    )
    if (orderIndex !== -1) {
      orders.value[orderIndex].status = status
      saveOrdersToStorage()
    }
  }

  const getOrderById = (orderId: string) => {
    return orders.value.find(
      (order: any) =>
        String(order.orderId) === String(orderId) || String(order.id) === String(orderId)
    )
  }

  // 获取订单详情（结合API数据和本地存储）
  const getOrderDetails = async (orderId: string, apiData?: any) => {
    if (apiData) {
      return {
        orderId: apiData.orderId || orderId,
        items: apiData.items || [],
        totalPrice: apiData.totalPrice || 0,
        tableName: apiData.tableName || orderInfo.value?.tableName || '',
        orderTime: apiData.orderTime,
        paymentTime: apiData.paymentTime,
        reservationTime: apiData.reservationTime,
        status: apiData.status,
        merchantName: apiData.merchantName,
        remark: apiData.remark || orderInfo.value?.remark || ''
      }
    }

    // 如果没有API数据，尝试从本地存储获取
    if (currentOrder.value && currentOrder.value.orderId === orderId) {
      return currentOrder.value
    }

    return null
  }

  // 持久化方法
  const saveOrdersToStorage = () => {
    try {
      localStorage.setItem('orders', JSON.stringify(orders.value))
    } catch (error) {
      console.error('保存订单列表失败:', error)
    }
  }

  const saveCurrentOrderToStorage = () => {
    try {
      if (currentOrder.value) {
        localStorage.setItem('currentOrder', JSON.stringify(currentOrder.value))
      }
    } catch (error) {
      console.error('保存当前订单失败:', error)
    }
  }

  const saveOrderInfoToStorage = () => {
    try {
      if (orderInfo.value) {
        localStorage.setItem('orderInfo', JSON.stringify(orderInfo.value))
      }
    } catch (error) {
      console.error('保存订单信息失败:', error)
    }
  }

  // 从localStorage恢复数据
  const loadFromStorage = () => {
    try {
      // 恢复订单列表
      const savedOrders = localStorage.getItem('orders')
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders)
        orders.value = Array.isArray(parsed)
          ? parsed
              .map((o: any) => normalizeOrderRecord(o))
              .filter((o: any) => {
                const orderId = String(o.id || o.orderId || '')
                return orderId && !orderId.includes('{{') && !orderId.includes('}}')
              })
          : []
      }

      // 恢复当前订单
      const savedCurrentOrder = localStorage.getItem('currentOrder')
      if (savedCurrentOrder) {
        currentOrder.value = JSON.parse(savedCurrentOrder)
      }

      // 恢复订单信息
      const savedOrderInfo = localStorage.getItem('orderInfo')
      if (savedOrderInfo) {
        orderInfo.value = JSON.parse(savedOrderInfo)
      }
    } catch (error) {
      console.error('加载订单数据失败:', error)
    }
  }

  // 生成模拟订单数据
  const generateMockOrders = () => {
    const mockOrders = [
      {
        orderId: 'ORD20240115001',
        items: [
          { id: 1, name: '牛肉面', price: 12, quantity: 2, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beef%20noodles%20in%20bowl&image_size=square' },
          { id: 2, name: '葱油拌面', price: 12, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=scallion%20oil%20noodles&image_size=square' }
        ],
        totalPrice: 36,
        tableName: 'A01',
        orderTime: '2024-01-15 12:30:00',
        paymentTime: '2024-01-15 12:32:00',
        status: 'completed',
        merchantName: '悦享轻食光',
        remark: '少辣'
      },
      {
        orderId: 'ORD20240115002',
        items: [
          { id: 3, name: '红烧肉', price: 23, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=braised%20pork%20belly&image_size=square' },
          { id: 4, name: '麻婆豆腐', price: 18, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mapo%20tofu&image_size=square' },
          { id: 5, name: '蛋炒饭', price: 8, quantity: 2, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=egg%20fried%20rice&image_size=square' }
        ],
        totalPrice: 57,
        tableName: 'A02',
        orderTime: '2024-01-15 18:45:00',
        paymentTime: '2024-01-15 18:48:00',
        status: 'completed',
        merchantName: '悦享轻食光',
        remark: ''
      },
      {
        orderId: 'ORD20240116001',
        items: [
          { id: 6, name: '扬州炒饭', price: 12, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=yangzhou%20fried%20rice&image_size=square' },
          { id: 7, name: '八宝粥', price: 5, quantity: 2, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=eight%20treasure%20porridge&image_size=square' }
        ],
        totalPrice: 22,
        tableName: 'B01',
        orderTime: '2024-01-16 09:15:00',
        paymentTime: '2024-01-16 09:17:00',
        status: 'completed',
        merchantName: '悦享轻食光',
        remark: '打包'
      },
      {
        orderId: 'ORD20240116002',
        items: [
          { id: 1, name: '牛肉面', price: 12, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beef%20noodles%20in%20bowl&image_size=square' },
          { id: 8, name: '炸酱面', price: 12, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=zhajiang%20noodles&image_size=square' }
        ],
        totalPrice: 24,
        tableName: 'A03',
        orderTime: '2024-01-16 14:20:00',
        status: 'unpaid',
        merchantName: '悦享轻食光',
        remark: ''
      },
      {
        orderId: 'ORD20240116003',
        items: [
          { id: 3, name: '红烧肉', price: 23, quantity: 2, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=braised%20pork%20belly&image_size=square' },
          { id: 9, name: '番茄炒蛋', price: 15, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tomato%20scrambled%20eggs&image_size=square' }
        ],
        totalPrice: 61,
        tableName: 'B02',
        orderTime: '2024-01-16 19:00:00',
        paymentTime: '2024-01-16 19:05:00',
        status: 'paid',
        merchantName: '悦享轻食光',
        remark: '尽快上菜'
      },
      {
        orderId: 'ORD20240117001',
        items: [
          { id: 10, name: '宫保鸡丁', price: 22, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kung%20pao%20chicken&image_size=square' },
          { id: 11, name: '蒜蓉空心菜', price: 16, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=garlic%20water%20spinach&image_size=square' },
          { id: 12, name: '酸辣汤', price: 12, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hot%20and%20sour%20soup&image_size=square' }
        ],
        totalPrice: 50,
        tableName: 'C01',
        orderTime: '2024-01-17 11:30:00',
        paymentTime: '2024-01-17 11:35:00',
        status: 'completed',
        merchantName: '悦享轻食光',
        remark: ''
      },
      {
        orderId: 'ORD20240117002',
        items: [
          { id: 13, name: '酸菜鱼', price: 38, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sour%20soup%20fish&image_size=square' },
          { id: 14, name: '清炒时蔬', price: 14, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stir%20fried%20vegetables&image_size=square' }
        ],
        totalPrice: 52,
        tableName: 'A04',
        orderTime: '2024-01-17 17:45:00',
        paymentTime: '2024-01-17 17:50:00',
        status: 'completed',
        merchantName: '悦享轻食光',
        remark: '鱼不要太辣'
      },
      {
        orderId: 'ORD20240118001',
        items: [
          { id: 15, name: '回锅肉', price: 26, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=twice%20cooked%20pork&image_size=square' },
          { id: 16, name: '干煸四季豆', price: 18, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dry%20fried%20string%20beans&image_size=square' },
          { id: 17, name: '白米饭', price: 3, quantity: 2, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20rice&image_size=square' }
        ],
        totalPrice: 50,
        tableName: 'B03',
        orderTime: '2024-01-18 12:00:00',
        status: 'unpaid',
        merchantName: '悦享轻食光',
        remark: ''
      },
      {
        orderId: 'ORD20240118002',
        items: [
          { id: 18, name: '糖醋排骨', price: 32, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sweet%20and%20sour%20pork%20ribs&image_size=square' },
          { id: 19, name: '凉拌黄瓜', price: 8, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cold%20cucumber&image_size=square' }
        ],
        totalPrice: 40,
        tableName: 'A05',
        orderTime: '2024-01-18 15:30:00',
        paymentTime: '2024-01-18 15:35:00',
        status: 'paid',
        merchantName: '悦享轻食光',
        remark: ''
      },
      {
        orderId: 'ORD20240118003',
        items: [
          { id: 20, name: '水煮鱼', price: 42, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sichuan%20boiled%20fish&image_size=square' },
          { id: 21, name: '土豆丝', price: 14, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=shredded%20potatoes&image_size=square' },
          { id: 22, name: '啤酒', price: 8, quantity: 2, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beer&image_size=square' }
        ],
        totalPrice: 72,
        tableName: 'C02',
        orderTime: '2024-01-18 19:30:00',
        paymentTime: '2024-01-18 19:35:00',
        status: 'completed',
        merchantName: '悦享轻食光',
        remark: '微辣'
      },
      {
        orderId: 'ORD20240119001',
        items: [
          { id: 23, name: '小炒肉', price: 28, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sauteed%20pork%20slices&image_size=square' },
          { id: 24, name: '蒜蓉西兰花', price: 16, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=garlic%20broccoli&image_size=square' }
        ],
        totalPrice: 44,
        tableName: 'A06',
        orderTime: '2024-01-19 10:00:00',
        paymentTime: '2024-01-19 10:05:00',
        status: 'completed',
        merchantName: '悦享轻食光',
        remark: '打包带走'
      },
      {
        orderId: 'ORD20240119002',
        items: [
          { id: 25, name: '鱼头豆腐汤', price: 36, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fish%20head%20tofu%20soup&image_size=square' },
          { id: 26, name: '炒青菜', price: 12, quantity: 1, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stir%20fried%20greens&image_size=square' },
          { id: 27, name: '馒头', price: 2, quantity: 3, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=steamed%20bun&image_size=square' }
        ],
        totalPrice: 54,
        tableName: 'B04',
        orderTime: '2024-01-19 14:00:00',
        status: 'unpaid',
        merchantName: '悦享轻食光',
        remark: ''
      }
    ]
    return mockOrders.map(o => normalizeOrderRecord(o))
  }

  // 初始化
  const initialize = () => {
    loadFromStorage()
    // 如果没有订单数据，添加模拟订单
    if (orders.value.length === 0) {
      orders.value = generateMockOrders()
      saveOrdersToStorage()
    }
  }

  return {
    // 状态
    orders,
    currentOrder,
    orderInfo,

    // 方法
    setOrders,
    setCurrentOrder,
    setOrderInfo,
    clearCurrentOrder,
    clearOrderInfo,
    addOrder,
    updateOrderStatus,
    getOrderById,
    getOrderDetails,
    initialize
  }
})