/**
 * @fileoverview 常量定义
 * @description 插件系统的全局常量、默认配置、API 路径等
 * @module utils/const
 * @author react-plugins
 * @version 0.3.1
 */

// ==================== 远程插件加载器默认配置 ====================

/**
 * 远程插件加载器默认配置
 */
export const REMOTE_LOADER_DEFAULTS = {
  /** 插件列表 API 端点 */
  PLUGINS_ENDPOINT: '/api/plugins',
  
  /** 插件文件基础路径 */
  PLUGINS_BASE_PATH: '/plugins/',
  
  /** 默认检测间隔（毫秒） */
  CHECK_INTERVAL: 5000,
  
  /** 轮询间隔（毫秒） */
  POLLING_INTERVAL: 30000,
  
  /** 是否自动加载新插件 */
  ENABLE_AUTO_LOAD: true,
  
  /** 是否启用缓存 */
  ENABLE_CACHE: true,
  
  /** 插件注册超时时间（毫秒） */
  REGISTRATION_TIMEOUT: 5000,
  
  /** 注册检查间隔（毫秒） */
  REGISTRATION_CHECK_INTERVAL: 100,
  
  /** 本地 manifest 文件路径 */
  MANIFEST_PATH: 'manifest.json'
} as const;

// ==================== API 端点 ====================

/**
 * API 端点常量
 */
export const API_ENDPOINTS = {
  /** 获取插件列表 */
  GET_PLUGINS: '/api/plugins',
  
  /** 上传插件 */
  UPLOAD_PLUGIN: '/api/plugins/upload',
  
  /** 删除插件 */
  DELETE_PLUGIN: (name: string) => `/api/plugins/${name}`,
  
  /** 获取插件详情 */
  GET_PLUGIN_DETAIL: (name: string) => `/api/plugins/${name}`
} as const;

// ==================== 文件路径 ====================

/**
 * 文件路径常量
 */
export const PATHS = {
  /** 插件目录 */
  PLUGINS_DIR: '/plugins/',
  
  /** Manifest 文件名 */
  MANIFEST_FILE: 'manifest.json',
  
  /** 全局模块注册对象 */
  GLOBAL_MODULES_KEY: '__PLUGIN_MODULES__',
  
  /** Base 标识 */
  GLOBAL_BASE_KEY: '__REACT_PLUGINS_BASE__'
} as const;

// ==================== 默认插件配置 ====================

/**
 * 插件默认配置
 */
export const PLUGIN_DEFAULTS = {
  /** 默认版本 */
  VERSION: '1.0.0',
  
  /** 默认内存预算（MB） */
  MEMORY_BUDGET: 50,
  
  /** 默认渲染预算（毫秒） */
  RENDER_BUDGET: 16,
  
  /** 默认加载优先级 */
  PRIORITY: 'auto' as const
} as const;

// ==================== 热插拔配置 ====================

/**
 * 热插拔管理器默认配置
 */
export const HOTPLUG_DEFAULTS = {
  /** 检测间隔（毫秒） */
  INTERVAL: 2000,
  
  /** 自动注册 */
  AUTO_REGISTER: true,
  
  /** 自动注销 */
  AUTO_UNREGISTER: true
} as const;

// ==================== 事件名称 ====================

/**
 * 插件系统事件名称
 */
export const PLUGIN_EVENTS = {
  /** 插件激活前 */
  BEFORE_ACTIVATE: 'plugin:beforeActivate',
  
  /** 插件激活后 */
  ON_ACTIVATE: 'plugin:onActivate',
  
  /** 插件停用 */
  ON_DEACTIVATE: 'plugin:onDeactivate',
  
  /** 插件销毁 */
  ON_DESTROY: 'plugin:onDestroy',
  
  /** 模块注册 */
  MODULE_REGISTERED: 'module:registered',
  
  /** 模块注销 */
  MODULE_UNREGISTERED: 'module:unregistered',
  
  /** 插件加载 */
  PLUGIN_LOADED: 'plugin:loaded',
  
  /** 插件卸载 */
  PLUGIN_UNLOADED: 'plugin:unloaded'
} as const;

// ==================== 错误消息 ====================

/**
 * 错误消息常量
 */
export const ERROR_MESSAGES = {
  /** 插件未找到 */
  PLUGIN_NOT_FOUND: (name: string) => `插件未找到: ${name}`,
  
  /** 插件加载失败 */
  PLUGIN_LOAD_FAILED: (name: string) => `插件加载失败: ${name}`,
  
  /** 插件注册超时 */
  PLUGIN_REGISTRATION_TIMEOUT: (name: string, timeout: number) => 
    `插件 ${name} 未在 ${timeout}ms 内完成注册`,
  
  /** 循环依赖 */
  CIRCULAR_DEPENDENCY: (path: string) => `检测到循环依赖: ${path}`,
  
  /** 依赖未满足 */
  DEPENDENCY_NOT_MET: (name: string, dependency: string) => 
    `插件 ${name} 的依赖 ${dependency} 未满足`,
  
  /** 权限不足 */
  INSUFFICIENT_PERMISSIONS: '权限不足，无法访问该插件',
  
  /** 内存超限 */
  MEMORY_LIMIT_EXCEEDED: (budget: number) => `内存使用超过预算: ${budget}MB`,
  
  /** 渲染超时 */
  RENDER_TIMEOUT: (budget: number) => `渲染时间超过预算: ${budget}ms`
} as const;

// ==================== 日志前缀 ====================

/**
 * 日志前缀
 */
export const LOG_PREFIXES = {
  /** 远程插件 */
  REMOTE_PLUGIN: '[RemotePlugin]',
  
  /** 热插拔 */
  HOTPLUG: '[HotPlug]',
  
  /** 模块管理器 */
  MODULE_MANAGER: '[ModuleManager]',
  
  /** 插件存储 */
  PLUGIN_STORE: '[PluginStore]',
  
  /** 依赖管理器 */
  DEPENDENCY_MANAGER: '[DependencyManager]',
  
  /** 插件宿主 */
  PLUGIN_HOST: '[PluginHost]'
} as const;

// ==================== 性能预算 ====================

/**
 * 性能预算常量
 */
export const PERFORMANCE_BUDGETS = {
  /** 内存警告阈值（MB） */
  MEMORY_WARNING: 0.8,
  
  /** 渲染警告阈值 */
  RENDER_WARNING: 0.8,
  
  /** 目标帧率 */
  TARGET_FPS: 60,
  
  /** 每帧时间（毫秒） */
  FRAME_TIME: 1000 / 60
} as const;

// ==================== 生命周期配置 ====================

/**
 * 生命周期管理器默认配置
 */
export const LIFECYCLE_DEFAULTS = {
  /** 停用超时（5分钟） */
  INACTIVE_TIMEOUT: 5 * 60 * 1000,
  
  /** 销毁超时（30分钟） */
  DESTROYED_TIMEOUT: 30 * 60 * 1000,
  
  /** 检查间隔（1分钟） */
  CHECK_INTERVAL: 60 * 1000,
  
  /** 状态清理延迟（1分钟） */
  STATE_CLEANUP_DELAY: 60000
} as const;

// ==================== 虚拟化配置 ====================

/**
 * 虚拟化渲染默认配置
 */
export const VIRTUALIZATION_DEFAULTS = {
  /** 默认项高度 */
  ITEM_HEIGHT: 50,
  
  /** 默认根边距 */
  ROOT_MARGIN: '50px',
  
  /** 默认阈值 */
  THRESHOLD: 0,
  
  /** 防抖延迟（毫秒） */
  DEBOUNCE_DELAY: 150
} as const;

// ==================== 缓存配置 ====================

/**
 * 缓存默认配置
 */
export const CACHE_DEFAULTS = {
  /** 默认缓存 TTL（1分钟） */
  DEFAULT_TTL: 60000,
  
  /** 依赖解析缓存 TTL */
  DEPENDENCY_CACHE_TTL: 60000
} as const;
