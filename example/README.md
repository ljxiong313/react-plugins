# React Plugins Monorepo - Base + 子模块热插拔架构

这是一个展示 **Base + 子模块热插拔架构** 的完整示例项目，采用 Monorepo 结构，每个插件模块可以独立构建和部署。

## 项目结构

```
example/
├── packages/
│   ├── base/                    # Base 基座应用
│   │   ├── src/
│   │   │   ├── core/
│   │   │   │   └── PluginHost.tsx   # 插件宿主组件
│   │   │   ├── components/
│   │   │   │   └── Layout.tsx       # 布局组件
│   │   │   ├── App.tsx
│   │   │   └── index.tsx
│   │   └── public/
│   │       └── plugins/         # 插件部署目录
│   │
│   ├── shared-types/            # 共享类型定义
│   │   └── src/
│   │       └── index.ts
│   │
│   ├── plugin-user/             # 用户管理插件模块
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── UserProfileWidget.tsx
│   │   │   │   ├── UserStatsWidget.tsx
│   │   │   │   ├── UserMenuItem.tsx
│   │   │   │   └── UserNotification.tsx
│   │   │   └── index.tsx
│   │   ├── webpack.config.js
│   │   └── package.json
│   │
│   ├── plugin-billing/          # 账单管理插件模块
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── BillingDashboard.tsx
│   │   │   │   └── BillingQuickAction.tsx
│   │   │   └── index.tsx
│   │   ├── webpack.config.js
│   │   └── package.json
│   │
│   ├── plugin-analytics/        # 数据分析插件模块
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── AnalyticsChart.tsx
│   │   │   │   └── RealtimeMetrics.tsx
│   │   │   └── index.tsx
│   │   ├── webpack.config.js
│   │   └── package.json
│   │
│   └── plugin-system/           # 系统管理插件模块
│       ├── src/
│       │   ├── components/
│       │   │   ├── SystemSettings.tsx
│       │   │   └── PluginManager.tsx
│       │   └── index.tsx
│       ├── webpack.config.js
│       └── package.json
│
├── scripts/
│   └── deploy-plugins.js        # 插件部署脚本
├── pnpm-workspace.yaml          # pnpm workspace 配置
├── .npmrc                       # pnpm 配置
└── package.json
```

## 核心特性

### 1. 独立构建部署
每个插件模块都是独立的 npm 包，可以：
- 独立开发 (`npm run dev`)
- 独立构建 (`npm run build`)
- 独立部署到 CDN/Nginx

### 2. 模块间依赖管理
```typescript
// plugin-billing 依赖 user 模块
const moduleDeclaration = {
  name: 'billing',
  dependencies: ['user'],  // 声明依赖
  plugins: [...]
};
```

### 3. 权限控制
```typescript
{
  permissions: ['analytics:read', 'analytics:export'],
  roles: ['admin', 'analyst', 'manager']
}
```

### 4. 性能预算
```typescript
{
  memoryBudget: 50,  // 50MB 内存预算
  renderBudget: 16   // 16ms 渲染预算 (60fps)
}
```

### 5. 声明式优先级
```typescript
{
  auto: true,              // 自动加载
  after: 'user-profile'    // 在 user-profile 之后加载
}
```

### 6. 服务注册中心

```typescript
// 模块注册服务
import { serviceRegistry } from '@spes/react-plugins';

class UserService {
  async getCurrentUser() { /* ... */ }
}

serviceRegistry.register('userService', new UserService(), {
  module: 'user',
  version: '1.0.0'
});

// 其他模块获取服务
const userService = serviceRegistry.getService<UserService>('userService');
if (userService) {
  const user = await userService.getCurrentUser();
}
```

## 快速开始

### 前置要求
- Node.js >= 16.0.0
- pnpm >= 8.0.0 (`npm install -g pnpm`)

### 1. 安装依赖
```bash
cd example
pnpm install
# 或
npm run install:all
```

### 2. 启动 Base 应用
```bash
npm run dev:base
# 访问 http://localhost:3000
```

### 3. 启动插件模块（可选）
在单独的终端窗口中：
```bash
# 启动用户模块
npm run dev:user

# 启动账单模块
npm run dev:billing

# 启动分析模块
npm run dev:analytics

# 启动系统模块
npm run dev:system
```

### 4. 构建所有插件
```bash
npm run build:plugins
```

### 5. 部署插件到 Base
```bash
npm run deploy:plugins
```

### 6. 构建并运行生产版本
```bash
npm run build:all
npm run serve
```

## 开发工作流

### 开发单个插件
```bash
cd packages/plugin-user
npm run dev
# 开发服务器运行在 http://localhost:3001
```

### 插件注册机制
每个插件模块通过 `window.__PLUGIN_MODULES__` 注册：

```typescript
// packages/plugin-user/src/index.tsx
const moduleDeclaration = {
  name: 'user',
  version: '1.0.0',
  dependencies: [],
  plugins: [
    {
      section: 'dashboard',
      config: {
        component: UserProfileWidget,
        name: 'user-profile',
        auto: true,
        tags: ['user', 'profile']
      }
    }
  ]
};

// 注册到全局
window.__PLUGIN_MODULES__.user = moduleDeclaration;
```

### Base 自动检测
Base 应用的 `PluginHost` 组件会自动检测并加载注册的插件：

```typescript
// packages/base/src/core/PluginHost.tsx
const checkModules = () => {
  const modules = window.__PLUGIN_MODULES__ || {};
  // 自动注册插件到 PluginStore
};
```

## 生产部署

### 方案 1: 静态文件部署
```bash
# 构建所有插件
npm run build:plugins

# 部署到 Base 的 public/plugins 目录
npm run deploy:plugins

# 构建 Base 应用
npm run build:base
```

### 方案 2: CDN 部署
```bash
# 构建插件
npm run build:plugins

# 上传到 CDN
aws s3 sync packages/plugin-user/dist/ s3://cdn.example.com/plugins/user/
aws s3 sync packages/plugin-billing/dist/ s3://cdn.example.com/plugins/billing/

# 修改 index.html 中的脚本路径
<script src="https://cdn.example.com/plugins/user/plugin-user.js"></script>
```

### 方案 3: Nginx 反向代理
```nginx
# nginx.conf
location /plugins/ {
    proxy_pass http://plugin-registry:8080/;
}
```

## 插件模块能力展示

| 模块 | 特性展示 |
|------|----------|
| **plugin-user** | auto 自动加载、after 顺序控制、生命周期钩子 |
| **plugin-billing** | 依赖管理 (depends on user)、生命周期完整演示 |
| **plugin-analytics** | 权限控制、性能预算、debug 配置 |
| **plugin-system** | 完整权限系统、插件管理器、系统设置 |

## 端口分配

| 服务 | 端口 |
|------|------|
| Base 应用 | 3000 |
| plugin-user | 3001 |
| plugin-billing | 3002 |
| plugin-analytics | 3003 |
| plugin-system | 3004 |

## 技术栈

- **Monorepo**: pnpm workspaces
- **构建**: Webpack 5
- **语言**: TypeScript
- **UI**: React 18
- **插件系统**: @spes/react-plugins

## 扩展指南

### 添加新插件模块

1. 创建目录结构：
```bash
mkdir packages/plugin-new
cd packages/plugin-new
npm init -y
```

2. 复制 webpack.config.js 和 tsconfig.json

3. 创建 src/index.tsx：
```typescript
const moduleDeclaration = {
  name: 'new',
  dependencies: [],
  plugins: [...]
};

window.__PLUGIN_MODULES__.new = moduleDeclaration;
```

4. 在根 package.json 添加脚本：
```json
{
  "scripts": {
    "dev:new": "cd packages/plugin-new && npm run dev"
  }
}
```

## 许可证

MIT
