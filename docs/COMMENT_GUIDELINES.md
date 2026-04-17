# 代码注释规范

## 文件头注释

每个源文件都应包含文件头注释，格式如下：

```typescript
/**
 * @fileoverview 文件简短描述
 * @description 文件详细描述，说明主要功能和用途
 * @module 模块路径（如：core/HotPlugManager）
 * @author @spes/react-plugins
 * @version 0.3.1
 */
```

### 必需标签

| 标签 | 说明 | 示例 |
|------|------|------|
| `@fileoverview` | 文件简短描述（一行） | 热插拔管理器 |
| `@description` | 文件详细描述 | 支持动态检测、加载、卸载子模块插件... |
| `@module` | 模块路径 | core/HotPlugManager |
| `@author` | 作者 | @spes/react-plugins |
| `@version` | 版本号 | 0.3.1 |

## 类型注释

### 接口/类型别名

```typescript
/**
 * 插件配置选项
 * @description 描述一个插件的完整配置选项
 * @property {ComponentType | ReactElement} component - 插件组件
 * @property {string} [name] - 插件唯一标识名称
 * @property {string} [version] - 插件版本号
 * @property {string} [module] - 所属模块
 * @property {string} [section] - 渲染区域
 * @property {boolean} [auto] - 是否自动加载
 * @property {string} [before] - 在此插件之前渲染
 * @property {string} [after] - 在此插件之后渲染
 * @property {string[]} [dependencies] - 必需依赖插件列表
 * @property {string[]} [optionalDependencies] - 可选依赖插件列表
 * @property {string[]} [permissions] - 所需权限列表
 * @property {string[]} [roles] - 所需角色列表
 * @property {number} [memoryBudget] - 内存预算（MB）
 * @property {number} [renderBudget] - 渲染性能预算（ms）
 * @example
 * const plugin: PluginOption = {
 *   component: MyWidget,
 *   name: 'my-widget',
 *   version: '1.0.0',
 *   module: 'user',
 *   auto: true,
 *   dependencies: ['auth-service']
 * }
 */
export interface PluginOption {
  component: ComponentType | ReactElement
  name?: string
  version?: string
  module?: string
  section?: string
  auto?: boolean
  before?: string
  after?: string
  dependencies?: string[]
  optionalDependencies?: string[]
  permissions?: string[]
  roles?: string[]
  memoryBudget?: number
  renderBudget?: number
}
```

### 类注释

```typescript
/**
 * 插件热插拔管理器
 * @description 支持动态检测、加载、卸载子模块插件
 * @example
 * const hotPlug = new HotPlugManager(store, moduleManager, {
 *   interval: 3000,
 *   autoRegister: true
 * });
 * hotPlug.startDetection();
 */
export class HotPlugManager {
  // ...
}
```

## 方法/函数注释

```typescript
/**
 * 启动自动检测
 * @description 开始定时检测子模块的注册和注销
 * @returns {void}
 * @example
 * hotPlugManager.startDetection();
 * // 控制台输出: [HotPlug] 模块自动检测已启动
 */
startDetection(): void {
  // ...
}

/**
 * 加载插件
 * @description 从远程加载指定插件
 * @param {RemotePluginInfo} info - 插件信息
 * @returns {Promise<boolean>} 加载是否成功
 * @throws {Error} 插件加载失败时抛出
 * @example
 * const success = await loader.loadPlugin({
 *   name: 'module-a',
 *   file: 'module-a.js',
 *   version: '1.0.0'
 * });
 */
async loadPlugin(info: RemotePluginInfo): Promise<boolean> {
  // ...
}
```

### 方法注释标签

| 标签 | 说明 | 必需 |
|------|------|------|
| `@description` | 方法描述 | 是 |
| `@param` | 参数说明 | 有参数时 |
| `@returns` | 返回值说明 | 有返回值时 |
| `@throws` | 异常说明 | 可能抛出异常时 |
| `@example` | 使用示例 | 推荐 |

## 属性/变量注释

```typescript
export class PluginStore {
  /**
   * 插件存储映射
   * @description 以 section 为键存储插件列表
   */
  private sections: PluginStoreType = {};
  
  /**
   * 事件总线实例
   * @description 用于插件间通信
   */
  private eventBus: EventBus = new EventBus();
  
  /**
   * 性能指标
   * @description 收集插件注册、渲染等性能数据
   */
  private metrics = {
    registerCount: 0,
    errorCount: 0,
    lastCleanup: Date.now()
  };
}
```

## 枚举注释

```typescript
/**
 * 插件状态枚举
 * @description 插件的生命周期状态
 */
export enum PluginState {
  /** 已注册但未激活 */
  REGISTERED = 'registered',
  /** 正在激活 */
  ACTIVATING = 'activating',
  /** 已激活 */
  ACTIVE = 'active',
  /** 已停用 */
  INACTIVE = 'inactive',
  /** 已销毁 */
  DESTROYED = 'destroyed'
}
```

## 注释工具

### 批量添加注释

使用提供的脚本自动为文件添加头注释：

```bash
node scripts/add-comments.js
```

### 手动添加注释模板

VS Code 可以配置代码片段快速插入：

```json
{
  "File Header Comment": {
    "prefix": "fileheader",
    "body": [
      "/**",
      " * @fileoverview $1",
      " * @description $2",
      " * @module $3",
      " * @author @spes/react-plugins",
      " * @version 0.3.1",
      " */",
      ""
    ]
  }
}
```

## 注释检查清单

添加注释时请检查：

- [ ] 文件头包含 `@fileoverview` 和 `@description`
- [ ] 所有公共 API（类、方法、类型）都有注释
- [ ] 复杂逻辑有行内注释说明
- [ ] 参数和返回值类型明确
- [ ] 关键示例代码正确可运行

## 示例文件

参考以下文件的注释风格：

- `src/types.tsx` - 类型定义注释（PluginOption 类型）
- `src/core/HotPlugManager.ts` - 类和方法注释
- `src/index.tsx` - 导出注释
- `src/utils/dependencyManager.ts` - 工具函数注释

## 类型命名规范

- 使用 `PluginOption` 作为插件配置类型（而非 `PluginType` 或 `StrictPluginConfig`）
- 使用 `PluginStoreType` 作为存储类型
- 使用 `BasePluginProps` 作为插件组件基础属性
