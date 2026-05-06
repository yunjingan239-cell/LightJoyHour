// src/api/request.ts
import axios from 'axios';
import ElMessage from 'element-plus/es/components/message/index'
import { useAppStore } from '@/stores/app'

// 创建axios实例
const request = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/dev-api', // 使用环境变量
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器（添加token）
request.interceptors.request.use(
  (config) => {
    console.log('请求拦截器 - 请求配置:', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL || ''}${config.url || ''}`
    })
    
    const appStore = useAppStore()
    const token = appStore.token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('请求拦截器错误:', error)
    return Promise.reject(error)
  }
);

// 响应拦截器（统一处理错误）
request.interceptors.response.use(
  (response) => {
    console.log('响应拦截器 - 响应数据:', {
      status: response.status,
      data: response.data,
      url: response.config.url
    })
    
    const res = response.data;
    if (res.code !== 200 && res.code !== 20000) {
      console.error('响应错误:', res)
      ElMessage.error(res.msg || res.message || '请求失败');
      return Promise.reject(res);
    }
    return res;
  },
  (error) => {
    console.error('响应拦截器错误:', {
      message: error.message,
      status: error.response?.status,
      url: error.config?.url
    })
    
    if (error.response?.status !== 404) {
      ElMessage.error(error.message || '网络异常，请稍后重试');
    }
    return Promise.reject(error);
  }
);

export default request;