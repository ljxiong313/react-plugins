/**
 * @fileoverview React Plugins 主入口文件
 * @description 导出插件系统的所有公共 API，包括基础组件、Hooks、核心架构、工具函数等
 * @module react-plugins
 */

// ==================== 基础导出 ====================

/**
 * 基础类型定义
 * @description 插件类型、存储类型、事件回调、依赖状态等基础类型
 */
export * from './types';

/**
 * 插件存储提供者组件
 * @description 为 React 应用提供插件存储上下文
 */
export {
  default as PluginStoreProvider,
  ProviderContext
} from './components/PluginStoreProvider';

/**
 * 插件存储类
 * @description 管理插件的注册、获取、移除等操作
 */
export { default as PluginStore } from './utils/store';
export type { RegisterPluginOptions } from './utils/store';

/**
 * 插件渲染组件
 * @description 渲染指定 section 下的所有插件
 */
export { default as Plugins } from './components/Plugins';

/**
 * 插件 Hooks
 * @description 获取插件列表和上下文
 */
export { default as usePlugins, usePluginsContext } from './hooks/usePlugins';
export type { UsePluginsContextReturn } from './hooks/usePlugins';

// ==================== 事件系统 ====================

/**
 * 事件系统 Hooks 和工具
 * @description 插件间通信的事件总线
 */
export { default as usePluginEvent } from './hooks/usePluginEvent';
export { EventBus, globalEventBus } from './utils/eventBus';
export type { EventCallback } from './utils/eventBus';

// ==================== 状态与依赖 ====================

/**
 * 插件状态管理 Hooks
 * @description 监听插件状态变化和依赖状态
 */
export { default as usePluginStatus } from './hooks/usePluginStatus';
export { default as usePluginDependencies } from './hooks/usePluginDependencies';
export type { UsePluginDependenciesReturn } from './hooks/usePluginDependencies';

// ==================== 虚拟化与性能 ====================

/**
 * 虚拟化渲染 Hooks
 * @description 优化大量插件的渲染性能
 */
export {
  default as useVirtualPlugins,
  usePaginatedPlugins,
  useLazyPlugins
} from './hooks/useVirtualPlugins';
export type {
  UseVirtualPluginsOptions,
  UseVirtualPluginsReturn,
  VirtualItem
} from './hooks/useVirtualPlugins';

// ==================== 核心架构（超大型项目支持）====================

/**
 * 模块管理器
 * @description 管理多个业务模块的注册、依赖解析和生命周期
 */
export { ModuleManager } from './core/ModuleManager';
export type { IModuleManager } from './types/strict';

/**
 * 依赖解析器
 * @description 增量依赖解析，支持 O(1) 添加和缓存查询
 */
export { DependencyResolver } from './core/DependencyResolver';
export type { IDependencyResolver } from './types/strict';

/**
 * 生命周期管理器
 * @description 管理插件的激活、停用、销毁等生命周期状态
 */
export { PluginLifecycle } from './core/PluginLifecycle';
export type { IPluginLifecycle } from './types/strict';

/**
 * 循环依赖检测器
 * @description 运行时检测循环依赖，生成可视化报告
 */
export { CircularDependencyDetector } from './core/CircularDependencyDetector';

/**
 * 热插拔管理器
 * @description 支持动态检测、加载、卸载子模块插件
 */
export { HotPlugManager } from './core/HotPlugManager';
export type { 
  DetectionConfig, 
  DetectionResult,
  ModuleDeclaration 
} from './core/HotPlugManager';

/**
 * 远程插件加载器
 * @description 支持从 HTTP 端点动态加载插件
 */
export { RemotePluginLoader } from './core/RemotePluginLoader';
export type {
  RemoteLoaderConfig,
  RemotePluginInfo
} from './core/RemotePluginLoader';

/**
 * 服务注册中心
 * @description 提供模块间服务发现机制，只存储服务实例引用，不存储业务数据
 */
export { serviceRegistry } from './core/ServiceRegistry';
export type {
  ServiceMeta,
  RegisterServiceOptions,
  ServiceChangeEvent,
  ServiceChangeListener
} from './core/ServiceRegistry';

// ==================== 严格类型系统 ====================

/**
 * 严格类型定义
 * @description 为超大型项目提供的严格类型约束
 */
export type {
  BasePluginProps,
  PluginMetadata,
  ModuleConfig,
  NamespaceConfig,
  DependencyNode,
  DependencyGraph,
  DependencyCheckResult,
  CircularDependencyReport,
  PluginState,
  PluginLifecycleEvent,
  VirtualizationConfig,
  PerformanceMetrics,
  MiddlewareContext,
  PluginMiddleware,
  StrictPluginStoreType,
  IServiceMeta,
  IRegisterServiceOptions,
  IServiceChangeEvent,
  IServiceRegistry
} from './types/strict';

/**
 * 插件状态枚举
 * @description 插件的生命周期状态
 */
export { PluginState as PluginStateEnum } from './types/strict';

// ==================== 依赖管理工具 ====================

/**
 * 依赖管理工具函数
 * @description 版本验证、依赖检查、循环依赖检测、加载顺序解析
 */
export {
  validateVersion,
  checkDependencies,
  detectCircularDependency,
  resolveLoadOrder
} from './utils/dependencyManager';

// ==================== 错误类型 ====================

/**
 * 错误类型
 * @description 插件系统的各种错误类型，用于精细化错误处理
 */
export {
  PluginError,
  PluginDependencyError,
  PluginVersionError,
  PluginCircularDependencyError,
  PluginNotFoundError
} from './utils/pluginErrors';

// ==================== Webpack 插件 ====================
// Webpack 插件作为独立入口点导出，不包含在主包中
// 使用方式: require('@spes/react-plugins/webpack')
// 详见: dist/webpack.js
