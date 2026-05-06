# 悦享轻食光 (Light Joy Hour) - 餐饮管理系统

一个基于 Vue 3 + TypeScript + Vite 构建的现代化餐饮管理系统，集成了用户点餐端、商家管理端以及 AI 智能助手。项目采用移动端优先的设计理念，提供流畅的交互体验与完善的管理功能。

## 🌟 项目亮点

- **🚀 现代技术栈**：采用 Vue 3 组合式 API、TypeScript、Vite 等前沿技术。
- **🤖 AI 智能助手**：集成 Coze 智能体，支持实时流式（SSE）对话，为顾客提供选餐建议，为商家提供经营分析。
- **📊 商家经营看板**：基于 ECharts 实现的数据可视化，多维度展示销售趋势、利润分析及热销排行。
- **📱 移动端优化**：针对手机端深度优化的 Tab 导航、瀑布流布局及手势交互。
- **🛡️ 权限分层管理**：完善的路由守卫与角色权限控制（访客/用户/商家），确保数据安全。
- **🌐 完善部署方案**：提供针对 Nginx 反向代理、SSL (SNI) 握手及流式传输的生产环境优化配置。

## 🛠️ 技术栈

- **前端框架**：[Vue 3](https://vuejs.org/) (Composition API)
- **构建工具**：[Vite 4](https://vitejs.dev/)
- **编程语言**：[TypeScript](https://www.typescriptlang.org/)
- **状态管理**：[Pinia](https://pinia.vuejs.org/)
- **UI 组件库**：[Element Plus](https://element-plus.org/)
- **图表库**：[ECharts 6](https://echarts.apache.org/)
- **Markdown 解析**：[Marked](https://marked.js.org/)
- **样式处理**：Sass / SCSS

## 📂 项目结构

```text
diancan/
├── src/
│   ├── api/            # 接口请求封装（用户端、商家端、AI代理等）
│   ├── components/     # 公共组件（AI 助手、图片懒加载、BackIcon等）
│   ├── router/         # 路由配置与全局守卫
│   ├── stores/         # Pinia 状态管理（App、Cart、Favorite等）
│   ├── types/          # TypeScript 全局类型定义
│   ├── utils/          # 工具函数（Axios 拦截器、格式化工具等）
│   └── views/          # 业务页面
│       ├── Home/       # 点餐首页、购物车
│       ├── Ai/         # AI 智能助手、流式对话
│       ├── Manage/     # 商家后台（经营看板、菜单管理、笔记管理等）
│       └── Profile/    # 个人中心、订单历史、收藏夹
├── .env.development    # 开发环境配置
├── .env.production     # 生产环境配置（已优化 Nginx 代理路径）
└── vite.config.ts      # Vite 构建与开发代理配置
```

## 🚀 快速开始

### 1. 环境准备
- **Node.js**: 建议 18.x 或更高版本
- **npm**: 建议 9.x 或更高版本

### 2. 安装与启动
```bash
# 安装依赖
npm install

# 启动开发服务器 (默认端口: 8888)
npm run dev

# 生产环境打包 (包含 TS 类型检查)
npm run build
```

## 🌐 生产环境部署 (Nginx)

为了确保 API 跨域和 Coze 流式传输在生产环境中正常工作，建议配置如下 Nginx：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html/dist;

    # 普通业务 API 代理
    location /prod-api/ {
        proxy_pass https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/;
        proxy_set_header Host mock.presstime.cn;
        proxy_ssl_server_name on; # 关键：解决外部 HTTPS 握手 SNI 问题
    }

    # Coze AI 助手代理 (流式传输)
    location /coze-api/ {
        proxy_pass https://fczrz4t779.coze.site/;
        proxy_set_header Host fczrz4t779.coze.site;
        proxy_buffering off;      # 关键：开启 SSE 流式响应
        proxy_cache off;
        proxy_ssl_server_name on;
    }

    # 前端路由兜底
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 📝 开发者指南

1. **接口联调**：生产环境接口统一走 `/prod-api` 前缀，由 Nginx 转发至 Mock 服务器。
2. **AI 功能**：如需修改 AI 智能体 ID 或 Token，请前往 `src/views/Ai/index.vue` 进行配置。
3. **角色切换**：项目支持角色动态切换，登录后可在个人中心查看不同角色的专属功能入口。

## 许可证

MIT License
