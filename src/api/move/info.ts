import request from '@/utils/request'
// 获取消息中心列表数据
export const getMessageCenterList = () => {
  return request.get('/info/list') 
}
// 获取系统公告列表
export const getSystemNews = () => {
  return request.get('system/news')
}