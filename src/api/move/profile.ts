import request from '../request'

// 获取当前用户信息
export const getUserInfo = () => {
  return request({
    url: '/user',
    method: 'GET'
  })
}

// 获取服务协议列表
export const getProtocols = () => {
  return request({
    url: '/profile/protocols',
    method: 'GET'
  })
}

// 获取帮助信息
export const getHelpInfo = () => {
  return request({
    url: '/profile/help',
    method: 'GET'
  })
}

// 提交反馈
export const submitFeedback = (data: { content: string }) => {
  return request({
    url: '/profile/feedback',
    method: 'POST',
    data
  })
}

// 获取关于我们信息
export const getAboutInfo = () => {
  return request({
    url: '/profile/about',
    method: 'GET'
  })
}

// 获取入驻步骤
export const getShopSteps = () => {
  return request({
    url: '/profile/shop/steps',
    method: 'GET'
  })
}

// 提交入驻申请
export const submitShopApply = (data: {
  name: string;
  phone: string;
  area: string;
  businessLicense?: string;
}) => {
  return request({
    url: '/profile/shop/apply',
    method: 'POST',
    data
  })
}