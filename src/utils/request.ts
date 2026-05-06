import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { ElMessage } from 'element-plus';

// 手动创建一个 axios 对象，参考: https://github.com/axios/axios#creating-an-instance
const request: AxiosInstance = axios.create({
  // 请求配置参考:https://axios-http.com/zh/docs/req_config
  // 根据不同环境设置 baseURL，最终发送请求时的URL为: baseURL + 发送请求时URL ,
  // 比如: 'baseURL: '/dev-api'' , 当请求 get('/test'), 最终发送请求是: /dev-api/test
  // baseURL: '/',
  // 获取根目录下的 .env.development 与 .env.production 中配置 VITE_APP_BASE_API 值
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 20000, // 请求超时的毫秒数, 请求时间超过指定值, 则请求会被中断
});

// 生产环境直接请求mock服务
const prodRequest: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_SERVICE_URL,
  timeout: 20000,
});

// 请求拦截器
request.interceptors.request.use(config => {
  // 在此处向请求头加上认证token
  return config;
}, error => {
  // 出现异常, catch可捕获到
  return Promise.reject(error);
});

// 生产环境请求拦截器
prodRequest.interceptors.request.use(config => {
  // 移除 /pro-api 前缀，直接请求mock服务
  config.url = config.url?.replace(/^\/pro-api/, '');
  console.log('Production request URL:', config.url);
  return config;
}, error => {
  return Promise.reject(error);
});

// 响应拦截器
request.interceptors.response.use(response => {
  // console.log('响应拦截器', response);
  const res = response.data;
  // 20000 正常响应, 返回响应结果给调用方
  if (res.code === 20000 || res.code === 200 || res.CODE === 20000 || res.CODE === 200) {
    return res;
  }
  // 非正常响应弹出错误信息,
  ElMessage.error(res.message || res.MESSAGE || '请求失败');
  return Promise.reject(res);
}, error => {
  // 处理响应错误
  const { message, response } = error;
  if (message.indexOf('timeout') !== -1) {
    ElMessage.error('网络超时!');
  } else if (message === 'Network Error') {
    ElMessage.error('网络连接错误!');
  } else {
    if (response.data) ElMessage.error(response.statusText);
    else ElMessage.error('接口路径找不到!');
  }
  return Promise.reject(error);
});

// 生产环境响应拦截器
prodRequest.interceptors.response.use(response => {
  const res = response.data;
  if (res.code === 20000 || res.code === 200 || res.CODE === 20000 || res.CODE === 200) {
    return res;  
  }
  ElMessage.error(res.message || res.MESSAGE || '请求失败');
  return Promise.reject(res);
}, error => {
  const { message, response } = error;
  if (message.indexOf('timeout') !== -1) {
    ElMessage.error('网络超时!');
  } else if (message === 'Network Error') {
    ElMessage.error('网络连接错误!');
  } else {
    if (response.data) ElMessage.error(response.statusText);
    else ElMessage.error('接口路径找不到!');
  }
  return Promise.reject(error);
});

console.log(import.meta.env.VITE_APP_BASE_API)

// 根据环境导出不同的请求实例
export default import.meta.env.DEV ? request : prodRequest;