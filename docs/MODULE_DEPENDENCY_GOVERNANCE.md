# 模块依赖治理方案

## 当前方案的问题

### 1. 导入方式不一致
```typescript
// ❌ 错误：解构导入（静态分析失败）
import { Button } from 'antd'
import { UserOutlined } from '@ant-design/icons'

// ✅ 正确：命名空间导入（运行时解构）
import * as Antd from 'antd'
import * as Icons from '@ant-design/icons'
const { Button } = Antd
const { UserOutlined } = Icons
```

### 2. 新增第三方依赖
```typescript
// 子模块新增依赖，但基座未提供
import { SomeNewLib } from 'some-new-lib'  // ❌ 运行时错误
```

### 3. 版本冲突
```typescript
// 子模块依赖 antd ^5.12.0
// 基座提供 antd ^5.15.0
// 可能出现类型不兼容
```

---

## 解决方案：四层治理体系

```
┌─────────────────────────────────────────────────────────────┐
│                    四层治理体系                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Layer 4: 运行时监控 (Runtime Monitor)                       │
│  ├─ 依赖加载失败告警                                         │
│  ├─ 版本不匹配检测                                           │
│  └─ 自动降级机制                                             │
│                                                             │
│  Layer 3: 构建时检查 (Build Time Check)                      │
│  ├─ ESLint 规则强制命名空间导入                               │
│  ├─ 依赖白名单校验                                           │
│  └─ 类型兼容性检查                                           │
│                                                             │
│  Layer 2: 开发时提示 (Dev Time Hint)                         │
│  ├─ IDE 插件实时提示                                         │
│  ├─ 代码模板自动生成                                         │
│  └─ 文档和示例                                               │
│                                                             │
│  Layer 1: 架构约束 (Architecture Constraint)                 │
│  ├─ 模块契约声明                                             │
│  ├─ 依赖注入机制                                             │
│  └─ 沙箱隔离                                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Layer 1: 架构约束

### 1.1 模块契约声明
```typescript
// modules/user/src/module.contract.ts
export const userModuleContract = {
  name: 'user',
  version: '1.0.0',
  
  // 声明依赖（基座必须提供）
  dependencies: {
    'react': '^18.0.0',
    'antd': '^5.12.0',
    '@backup/shared': '^1.0.0'
  },
  
  // 可选依赖（基座提供则使用，否则模块自己处理）
  optionalDependencies: {
    'lodash': '^4.17.0'
  },
  
  // 模块导出能力
  exports: {
    services: ['userService', 'authStore'],
    components: ['UserWidget', 'UserList'],
    routes: ['/user', '/user/list']
  }
}
```

### 1.2 依赖注入机制
```typescript
// 基座提供依赖注入容器
class DependencyContainer {
  private providers = new Map<string, any>()
  
  // 注册依赖
  register(name: string, provider: () => any) {
    this.providers.set(name, provider)
  }
  
  // 获取依赖（懒加载）
  get(name: string) {
    const provider = this.providers.get(name)
    if (!provider) {
      throw new Error(`依赖 "${name}" 未注册`)
    }
    return provider()
  }
  
  // 检查是否存在
  has(name: string) {
    return this.providers.has(name)
  }
}

// 全局容器
window.__DEP_CONTAINER__ = new DependencyContainer()

// 基座注册依赖
window.__DEP_CONTAINER__.register('react', () => require('react'))
window.__DEP_CONTAINER__.register('antd', () => require('antd'))
```

### 1.3 模块沙箱
```typescript
// 模块在沙箱中运行，隔离全局污染
class ModuleSandbox {
  constructor(private moduleName: string) {}
  
  // 安全的导入函数
  async safeImport(specifier: string) {
    // 检查是否在白名单中
    if (!this.isAllowed(specifier)) {
      console.warn(`[Sandbox] "${specifier}" 不在允许列表中`)
      return this.createFallback(specifier)
    }
    
    try {
      return await import(/* @vite-ignore */ specifier)
    } catch (error) {
      console.error(`[Sandbox] 导入失败: ${specifier}`, error)
      return this.createFallback(specifier)
    }
  }
  
  private isAllowed(specifier: string): boolean {
    const allowed = [
      'react', 'react-dom', 'antd', '@ant-design/icons',
      '@backup/shared', '@spes/react-plugins'
    ]
    return allowed.some(a => specifier === a || specifier.startsWith(a + '/'))
  }
  
  private createFallback(specifier: string) {
    // 返回一个空对象或占位组件
    return new Proxy({}, {
      get(target, prop) {
        console.warn(`[Fallback] "${specifier}.${String(prop)}" 不可用`)
        return () => null  // 返回空组件
      }
    })
  }
}
```

---

## Layer 2: 开发时提示

### 2.1 ESLint 规则
```javascript
// .eslintrc.js
module.exports = {
  rules: {
    // 强制使用命名空间导入
    'no-restricted-syntax': [
      'error',
      {
        selector: 'ImportDeclaration[source.value=/^(react|react-dom|antd|@ant-design\/icons|@backup\/shared|@spes\/react-plugins)$/] > ImportSpecifier',
        message: '必须使用命名空间导入: import * as X from "module"'
      }
    ],
    
    // 检查未声明的依赖
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['**'],
            regex: '^(?!(react|react-dom|antd|@ant-design/icons|@backup/shared|@spes/react-plugins|\.))',
            message: '此依赖未在基座中注册，请先联系基座维护者'
          }
        ]
      }
    ]
  }
}
```

### 2.2 TypeScript 类型保护
```typescript
// 模块中使用的类型定义
// types/module-env.d.ts

declare module 'react' {
  // 强制使用命名空间导入
  export = React
  export as namespace React
}

declare module 'antd' {
  export = Antd
  export as namespace Antd
}

// 禁止解构导入的类型提示
type NoDestructuringImport = never
```

### 2.3 代码模板
```typescript
// .vscode/snippets/typescript.json
{
  "Import Shared": {
    "prefix": "imp-shared",
    "body": [
      "import * as Shared from '@backup/shared'",
      "const { ${1:moduleManager}, ${2:pluginStore} } = Shared"
    ]
  },
  "Import Icons": {
    "prefix": "imp-icons",
    "body": [
      "import * as Icons from '@ant-design/icons'",
      "const { ${1:UserOutlined} } = Icons"
    ]
  }
}
```

---

## Layer 3: 构建时检查

### 3.1 依赖白名单校验
```javascript
// scripts/check-dependencies.js
const fs = require('fs')
const path = require('path')

const ALLOWED_DEPENDENCIES = [
  'react', 'react-dom', 'react-router-dom',
  'mobx', 'mobx-react',
  'antd', '@ant-design/icons',
  'dayjs', 'axios',
  '@backup/shared', '@spes/react-plugins'
]

function checkPackageJson(modulePath) {
  const pkg = JSON.parse(fs.readFileSync(
    path.join(modulePath, 'package.json'), 'utf-8'
  ))
  
  const deps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.peerDependencies || {})
  ]
  
  const violations = deps.filter(d => !ALLOWED_DEPENDENCIES.includes(d))
  
  if (violations.length > 0) {
    console.error(`❌ 模块 ${pkg.name} 包含未授权依赖:`)
    violations.forEach(v => console.error(`   - ${v}`))
    process.exit(1)
  }
  
  console.log(`✅ 模块 ${pkg.name} 依赖检查通过`)
}

// 检查所有模块
['packages/modules/user', 'packages/modules/cluster'].forEach(checkPackageJson)
```

### 3.2 Vite 插件检查
```typescript
// vite-plugin-dependency-check.ts
import { Plugin } from 'vite'

export function dependencyCheckPlugin(): Plugin {
  return {
    name: 'dependency-check',
    buildStart() {
      // 构建前检查
    },
    transform(code, id) {
      // 检查导入语句
      if (id.includes('node_modules')) return
      
      const importRegex = /import\s+{([^}]+)}\s+from\s+['"]([^'"]+)['"]/g
      let match
      
      while ((match = importRegex.exec(code)) !== null) {
        const [, imports, source] = match
        
        // 检查是否使用了命名空间导入
        if (isSharedDependency(source)) {
          this.warn(
            `文件 ${id} 使用了解构导入 "${imports}" from "${source}"，` +
            `建议使用: import * as X from "${source}"`
          )
        }
      }
    }
  }
}
```

---

## Layer 4: 运行时监控

### 4.1 依赖加载监控
```typescript
// 增强的 Proxy 包装器（带监控）
function createMonitoredProxy(depName: string, getDep: () => any) {
  const handler = {
    get(target: any, prop: string | symbol) {
      const dep = getDep()
      
      if (!dep) {
        // 记录错误并上报
        reportError({
          type: 'DEPENDENCY_NOT_FOUND',
          dependency: depName,
          property: String(prop),
          timestamp: Date.now()
        })
        
        throw new Error(
          `[Vendor] "${depName}" 未注册。\n` +
          `可用依赖: ${Object.keys(window.__DEPENDENCIES__ || {}).join(', ')}`
        )
      }
      
      if (!(prop in dep)) {
        // 记录属性访问错误
        reportError({
          type: 'PROPERTY_NOT_FOUND',
          dependency: depName,
          property: String(prop),
          available: Object.keys(dep),
          timestamp: Date.now()
        })
        
        console.warn(`[Vendor] "${depName}" 没有导出 "${String(prop)}"`)
        return undefined
      }
      
      return dep[prop]
    }
  }
  
  return new Proxy({}, handler)
}

// 错误上报
function reportError(error: any) {
  // 发送到监控系统
  if (window.__ERROR_REPORTER__) {
    window.__ERROR_REPORTER__(error)
  }
  
  // 本地存储用于调试
  const errors = JSON.parse(localStorage.getItem('vendor_errors') || '[]')
  errors.push(error)
  localStorage.setItem('vendor_errors', JSON.stringify(errors))
}
```

### 4.2 版本兼容性检查
```typescript
// 模块加载时检查版本
class VersionChecker {
  private baseVersions: Record<string, string> = {}
  
  registerBaseVersions(versions: Record<string, string>) {
    this.baseVersions = versions
  }
  
  checkCompatibility(moduleName: string, dependencies: Record<string, string>) {
    const issues: string[] = []
    
    for (const [dep, requiredRange] of Object.entries(dependencies)) {
      const baseVersion = this.baseVersions[dep]
      if (!baseVersion) {
        issues.push(`基座未提供 "${dep}"`)
        continue
      }
      
      if (!this.satisfies(baseVersion, requiredRange)) {
        issues.push(
          `"${dep}" 版本不匹配: 基座 ${baseVersion}, ` +
          `模块 ${moduleName} 需要 ${requiredRange}`
        )
      }
    }
    
    if (issues.length > 0) {
      console.warn(`[VersionChecker] 模块 "${moduleName}" 版本问题:`, issues)
      // 可以选择阻止加载或仅警告
    }
  }
  
  private satisfies(version: string, range: string): boolean {
    // 简化版本，实际使用 semver 库
    return true
  }
}
```

---

## 快速修复：当前项目治理

### 步骤 1: 添加 ESLint 规则
```bash
npm install -D eslint-plugin-import
```

```javascript
// .eslintrc.js
module.exports = {
  overrides: [
    {
      files: ['packages/modules/**/*.ts', 'packages/modules/**/*.tsx'],
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            selector: 'ImportDeclaration[source.value=/^(react|react-dom|antd|@ant-design\/icons|@backup\/shared|@spes\/react-plugins)$/] > ImportSpecifier',
            message: '必须使用命名空间导入，例如: import * as Icons from "@ant-design/icons"'
          }
        ]
      }
    }
  ]
}
```

### 步骤 2: 添加构建检查
```bash
# package.json
{
  "scripts": {
    "check:deps": "node scripts/check-dependencies.js",
    "build": "npm run check:deps && npm run build:shared && npm run build:modules && npm run build:app"
  }
}
```

### 步骤 3: 添加运行时监控
```typescript
// 在 vendor.ts 中添加
if (import.meta.env.DEV) {
  // 开发模式：严格检查
  window.__STRICT_MODE__ = true
}

// 在 Proxy 包装中添加监控
```

---

## 总结

| 治理层级 | 实施成本 | 效果 | 优先级 |
|----------|----------|------|--------|
| ESLint 规则 | 低 | 高 | ⭐⭐⭐⭐⭐ |
| 构建检查 | 低 | 高 | ⭐⭐⭐⭐⭐ |
| 运行时监控 | 中 | 中 | ⭐⭐⭐⭐ |
| 模块契约 | 中 | 高 | ⭐⭐⭐⭐ |
| 沙箱隔离 | 高 | 高 | ⭐⭐⭐ |

**推荐实施顺序**:
1. 立即：添加 ESLint 规则（阻止错误导入）
2. 本周：添加构建检查（阻止非法依赖）
3. 下周：添加运行时监控（发现问题）
4. 后续：模块契约和沙箱（完善体系）
