/**
 * @fileoverview 常量定义
 * @description 插件系统的全局常量、默认配置、API 路径等
 * @module utils/const
 * @author react-plugins
 * @version 0.3.1
 */
/**
 * 远程插件加载器默认配置
 */
export declare const REMOTE_LOADER_DEFAULTS: {
    /** 插件列表 API 端点 */
    readonly PLUGINS_ENDPOINT: "/api/plugins";
    /** 插件文件基础路径 */
    readonly PLUGINS_BASE_PATH: "/plugins/";
    /** 默认检测间隔（毫秒） */
    readonly CHECK_INTERVAL: 5000;
    /** 轮询间隔（毫秒） */
    readonly POLLING_INTERVAL: 30000;
    /** 是否自动加载新插件 */
    readonly ENABLE_AUTO_LOAD: true;
    /** 是否启用缓存 */
    readonly ENABLE_CACHE: true;
    /** 插件注册超时时间（毫秒） */
    readonly REGISTRATION_TIMEOUT: 5000;
    /** 注册检查间隔（毫秒） */
    readonly REGISTRATION_CHECK_INTERVAL: 100;
    /** 本地 manifest 文件路径 */
    readonly MANIFEST_PATH: "manifest.json";
};
/**
 * API 端点常量
 */
export declare const API_ENDPOINTS: {
    /** 获取插件列表 */
    readonly GET_PLUGINS: "/api/plugins";
    /** 上传插件 */
    readonly UPLOAD_PLUGIN: "/api/plugins/upload";
    /** 删除插件 */
    readonly DELETE_PLUGIN: (name: string) => string;
    /** 获取插件详情 */
    readonly GET_PLUGIN_DETAIL: (name: string) => string;
};
/**
 * 文件路径常量
 */
export declare const PATHS: {
    /** 插件目录 */
    readonly PLUGINS_DIR: "/plugins/";
    /** Manifest 文件名 */
    readonly MANIFEST_FILE: "manifest.json";
    /** 全局模块注册对象 */
    readonly GLOBAL_MODULES_KEY: "__PLUGIN_MODULES__";
    /** Base 标识 */
    readonly GLOBAL_BASE_KEY: "__REACT_PLUGINS_BASE__";
};
/**
 * 插件默认配置
 */
export declare const PLUGIN_DEFAULTS: {
    /** 默认版本 */
    readonly VERSION: "1.0.0";
    /** 默认内存预算（MB） */
    readonly MEMORY_BUDGET: 50;
    /** 默认渲染预算（毫秒） */
    readonly RENDER_BUDGET: 16;
    /** 默认加载优先级 */
    readonly PRIORITY: "auto";
};
/**
 * 热插拔管理器默认配置
 */
export declare const HOTPLUG_DEFAULTS: {
    /** 检测间隔（毫秒） */
    readonly INTERVAL: 2000;
    /** 自动注册 */
    readonly AUTO_REGISTER: true;
    /** 自动注销 */
    readonly AUTO_UNREGISTER: true;
};
/**
 * 插件系统事件名称
 */
export declare const PLUGIN_EVENTS: {
    /** 插件激活前 */
    readonly BEFORE_ACTIVATE: "plugin:beforeActivate";
    /** 插件激活后 */
    readonly ON_ACTIVATE: "plugin:onActivate";
    /** 插件停用 */
    readonly ON_DEACTIVATE: "plugin:onDeactivate";
    /** 插件销毁 */
    readonly ON_DESTROY: "plugin:onDestroy";
    /** 模块注册 */
    readonly MODULE_REGISTERED: "module:registered";
    /** 模块注销 */
    readonly MODULE_UNREGISTERED: "module:unregistered";
    /** 插件加载 */
    readonly PLUGIN_LOADED: "plugin:loaded";
    /** 插件卸载 */
    readonly PLUGIN_UNLOADED: "plugin:unloaded";
};
/**
 * 错误消息常量
 */
export declare const ERROR_MESSAGES: {
    /** 插件未找到 */
    readonly PLUGIN_NOT_FOUND: (name: string) => string;
    /** 插件加载失败 */
    readonly PLUGIN_LOAD_FAILED: (name: string) => string;
    /** 插件注册超时 */
    readonly PLUGIN_REGISTRATION_TIMEOUT: (name: string, timeout: number) => string;
    /** 循环依赖 */
    readonly CIRCULAR_DEPENDENCY: (path: string) => string;
    /** 依赖未满足 */
    readonly DEPENDENCY_NOT_MET: (name: string, dependency: string) => string;
    /** 权限不足 */
    readonly INSUFFICIENT_PERMISSIONS: "权限不足，无法访问该插件";
    /** 内存超限 */
    readonly MEMORY_LIMIT_EXCEEDED: (budget: number) => string;
    /** 渲染超时 */
    readonly RENDER_TIMEOUT: (budget: number) => string;
};
/**
 * 日志前缀
 */
export declare const LOG_PREFIXES: {
    /** 远程插件 */
    readonly REMOTE_PLUGIN: "[RemotePlugin]";
    /** 热插拔 */
    readonly HOTPLUG: "[HotPlug]";
    /** 模块管理器 */
    readonly MODULE_MANAGER: "[ModuleManager]";
    /** 插件存储 */
    readonly PLUGIN_STORE: "[PluginStore]";
    /** 依赖管理器 */
    readonly DEPENDENCY_MANAGER: "[DependencyManager]";
    /** 插件宿主 */
    readonly PLUGIN_HOST: "[PluginHost]";
};
/**
 * 性能预算常量
 */
export declare const PERFORMANCE_BUDGETS: {
    /** 内存警告阈值（MB） */
    readonly MEMORY_WARNING: 0.8;
    /** 渲染警告阈值 */
    readonly RENDER_WARNING: 0.8;
    /** 目标帧率 */
    readonly TARGET_FPS: 60;
    /** 每帧时间（毫秒） */
    readonly FRAME_TIME: number;
};
/**
 * 生命周期管理器默认配置
 */
export declare const LIFECYCLE_DEFAULTS: {
    /** 停用超时（5分钟） */
    readonly INACTIVE_TIMEOUT: number;
    /** 销毁超时（30分钟） */
    readonly DESTROYED_TIMEOUT: number;
    /** 检查间隔（1分钟） */
    readonly CHECK_INTERVAL: number;
    /** 状态清理延迟（1分钟） */
    readonly STATE_CLEANUP_DELAY: 60000;
};
/**
 * 虚拟化渲染默认配置
 */
export declare const VIRTUALIZATION_DEFAULTS: {
    /** 默认项高度 */
    readonly ITEM_HEIGHT: 50;
    /** 默认根边距 */
    readonly ROOT_MARGIN: "50px";
    /** 默认阈值 */
    readonly THRESHOLD: 0;
    /** 防抖延迟（毫秒） */
    readonly DEBOUNCE_DELAY: 150;
};
/**
 * 缓存默认配置
 */
export declare const CACHE_DEFAULTS: {
    /** 默认缓存 TTL（1分钟） */
    readonly DEFAULT_TTL: 60000;
    /** 依赖解析缓存 TTL */
    readonly DEPENDENCY_CACHE_TTL: 60000;
};
