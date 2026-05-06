// src/api/move/orders.ts
import request from '@/utils/request'

export interface OrderItem {
  name: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  merchantName: string
  orderTime: string
  totalPrice: number
  status: 'pending' | 'paid' | 'completed' | 'cancelled'
  items: OrderItem[]
}

export interface OrdersResponse {
  CODE: number
  MESSAGE: string
  DATA: Order[]
}

export interface OrderDetail {
  id: string
  merchantName: string
  orderTime: string
  totalPrice: number
  status: 'pending' | 'paid' | 'completed' | 'cancelled'
  items: OrderItem[]
  notes?: string
  tableNumber: string
  pickupNumber: string
  paymentTime: string
}

export interface OrderDetailResponse {
  CODE: number
  MESSAGE: string
  DATA: OrderDetail
}

// 模拟菜品数据（与菜单数据一致）
const menuItems = [
  { name: '番茄炒蛋', price: 18 },
  { name: '水煮肉片', price: 20 },
  { name: '红烧肉', price: 35 },
  { name: '蒜蓉西兰花', price: 16 },
  { name: '宫保鸡丁', price: 28 },
  { name: '麻婆豆腐', price: 14 },
  { name: '清蒸鱼', price: 42 },
  { name: '酸辣土豆丝', price: 12 },
  { name: '青椒肉丝', price: 22 },
  { name: '蒜蓉空心菜', price: 14 },
  { name: '糖醋排骨', price: 32 },
  { name: '油焖大虾', price: 48 }
]

// 生成随机订单
const generateOrder = (index: number, status: 'pending' | 'paid' | 'completed'): Order => {
  const randomItems = []
  const itemCount = Math.floor(Math.random() * 3) + 1 // 1-3个菜品
  
  for (let i = 0; i < itemCount; i++) {
    const menuItem = menuItems[Math.floor(Math.random() * menuItems.length)]
    randomItems.push({
      name: menuItem.name,
      quantity: Math.floor(Math.random() * 2) + 1,
      price: menuItem.price
    })
  }
  
  const totalPrice = randomItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  
  // 生成不同日期的订单
  const date = new Date()
  date.setDate(date.getDate() - Math.floor(Math.random() * 7))
  date.setHours(Math.floor(Math.random() * 12) + 10)
  date.setMinutes(Math.floor(Math.random() * 60))
  
  return {
    id: `210000${Date.now()}${index.toString().padStart(4, '0')}`,
    merchantName: '悦享轻食光',
    orderTime: date.toISOString().replace('T', ' ').slice(0, 19),
    totalPrice,
    status,
    items: randomItems
  }
}

// 生成模拟订单数据
const generateMockOrders = (): Order[] => {
  const orders: Order[] = []
  
  // 5个未付款订单
  for (let i = 0; i < 5; i++) {
    orders.push(generateOrder(i, 'pending'))
  }
  
  // 8个已付款订单
  for (let i = 5; i < 13; i++) {
    orders.push(generateOrder(i, 'paid'))
  }
  
  // 12个已完成订单
  for (let i = 13; i < 25; i++) {
    orders.push(generateOrder(i, 'completed'))
  }
  
  return orders
}

export const getOrders = async (): Promise<OrdersResponse> => {
  try {
    const response = await request.get('/orders/list') as any
    
    // 如果API返回了数据，检查数量是否足够且商家名称正确
    if (response && response.CODE === 20000 && response.DATA && response.DATA.length > 0) {
      const existingOrders = response.DATA
      
      // 过滤掉商家名称不是"悦享轻食光"的旧订单
      const validOrders = existingOrders.filter((order: Order) => order.merchantName === '悦享轻食光')
      
      // 如果数据不足25条，补充模拟数据
      if (validOrders.length < 25) {
        const mockOrders = generateMockOrders()
        // 合并去重
        const existingIds = new Set(validOrders.map((o: Order) => o.id))
        const newOrders = mockOrders.filter((o: Order) => !existingIds.has(o.id))
        return {
          CODE: 20000,
          MESSAGE: 'success',
          DATA: [...validOrders, ...newOrders].slice(0, 25)
        }
      }
      
      return {
        CODE: 20000,
        MESSAGE: 'success',
        DATA: validOrders.slice(0, 25)
      }
    }
    
    // 如果API没有返回有效数据，返回模拟数据
    return {
      CODE: 20000,
      MESSAGE: 'success',
      DATA: generateMockOrders()
    }
  } catch (error) {
    console.error('获取订单列表失败，使用模拟数据:', error)
    // 返回模拟数据
    return {
      CODE: 20000,
      MESSAGE: 'success',
      DATA: generateMockOrders()
    }
  }
}

export const getOrderDetail = async (orderId: string): Promise<OrderDetailResponse> => {
  try {
    const response = await request.get(`/order/detail?orderId=${orderId}`) as any
    
    // 直接返回mock接口的数据，不做任何模拟处理
    if (response && response.CODE === 20000 && response.DATA) {
      return response
    }
    
    // 如果没有获取到数据，生成模拟订单详情
    const orders = generateMockOrders()
    const order = orders.find(o => o.id === orderId) || orders[0]
    
    return {
      CODE: 20000,
      MESSAGE: 'success',
      DATA: {
        ...order,
        tableNumber: `T${Math.floor(Math.random() * 20) + 1}`,
        pickupNumber: `${Math.floor(Math.random() * 900) + 100}`,
        paymentTime: order.status !== 'pending' ? order.orderTime : ''
      } as OrderDetail
    }
  } catch (error) {
    console.error('获取订单详情失败，使用模拟数据:', error)
    
    // 返回模拟数据
    const orders = generateMockOrders()
    const order = orders.find(o => o.id === orderId) || orders[0]
    
    return {
      CODE: 20000,
      MESSAGE: 'success',
      DATA: {
        ...order,
        tableNumber: `T${Math.floor(Math.random() * 20) + 1}`,
        pickupNumber: `${Math.floor(Math.random() * 900) + 100}`,
        paymentTime: order.status !== 'pending' ? order.orderTime : ''
      } as OrderDetail
    }
  }
}