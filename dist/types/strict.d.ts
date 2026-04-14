/**
 * @fileoverview 严格类型定义
 * @description 为超大型项目提供的严格类型约束和接口定义
 * @module types/strict
 * @author react-plugins
 * @version 0.3.1
 */
import { PluginOption, BasePluginProps } from '../types';
export type { BasePluginProps };
/**
 * 插件状态枚举
 */
export declare enum PluginState {
    /** 已注册但未激活 */
    REGISTERED = "registered",
    /** 正在激活 */
    ACTIVATING = "activating",
    /** 已激活 */
    ACTIVE = "active",
    /** 正在停用 */
    DEACTIVATING = "deactivating",
    /** 已停用 */
    INACTIVE = "inactive",
    /** 发生错误 */
    ERROR = "error",
    /** 已销毁 */
    DESTROYED = "destroyed"
}
/**
 * 插件元数据接口
 * @deprecated 直接使用 PluginType，此接口保留以兼容旧代码
 */
export interface PluginMetadata {
    /** 插件名称（唯一标识） */
    name: string;
    /** 插件版本 */
    version: string;
    /** 所属模块 */
    module: string;
    /** 显示名称（用于UI展示） */
    displayName?: string;
    /** 插件描述 */
    description?: string;
    /** 作者信息 */
    author?: {
        name: string;
        email?: string;
        organization?: string;
    };
    /** 创建时间 */
    createdAt?: string;
    /** 最后更新时间 */
    updatedAt?: string;
}
/**
 * 模块配置接口
 */
export interface ModuleConfig {
    /** 模块名称（唯一标识） */
    name: string;
    /** 模块版本 */
    version: string;
    /** 模块依赖的其他模块 */
    dependencies?: string[];
    /** 是否懒加载整个模块 */
    lazy?: boolean;
    /** 模块描述 */
    description?: string;
}
/**
 * 命名空间配置
 */
export interface NamespaceConfig {
    /** 命名空间名称 */
    name: string;
    /** 所属模块 */
    module: string;
    /** 是否隔离（隔离的命名空间插件不能互相访问） */
    isolated?: boolean;
}
/**
 * 依赖图节点
 */
export interface DependencyNode {
    /** 插件名称 */
    name: string;
    /** 入度（被多少插件依赖） */
    inDegree: number;
    /** 出度（依赖多少插件） */
    outDegree: number;
    /** 依赖的插件列表 */
    dependencies: string[];
    /** 被哪些插件依赖 */
    dependents: string[];
}
/**
 * 依赖图结构
 */
export interface DependencyGraph {
    /** 节点映射 */
    nodes: Map<string, DependencyNode>;
    /** 边列表 [from, to][] */
    edges: Array<[string, string]>;
}
/**
 * 依赖检查结果
 */
export interface DependencyCheckResult {
    /** 是否满足 */
    satisfied: boolean;
    /** 缺失的必需依赖 */
    missing: string[];
    /** 版本不匹配的依赖 */
    versionMismatches: Array<{
        name: string;
        required: string;
        actual: string;
    }>;
    /** 可选依赖缺失 */
    optionalMissing: string[];
    /** 检查时间戳 */
    timestamp: number;
    /** 缓存有效期 */
    ttl?: number;
}
/**
 * 循环依赖报告
 */
export interface CircularDependencyReport {
    /** 是否存在循环依赖 */
    hasCircular: boolean;
    /** 循环链列表 */
    cycles: string[][];
    /** 涉及的插件总数 */
    affectedPlugins: number;
    /** 检测时间 */
    detectedAt: Date;
    /** 严重程度 */
    severity: 'warning' | 'error' | 'critical';
}
/**
 * 插件生命周期事件
 */
export interface PluginLifecycleEvent {
    /** 事件类型 */
    type: 'register' | 'activate' | 'deactivate' | 'destroy' | 'error';
    /** 插件名称 */
    pluginName: string;
    /** 所属模块 */
    module?: string;
    /** 时间戳 */
    timestamp: number;
    /** 错误信息（如果是错误事件） */
    error?: Error;
    /** 前一个状态 */
    previousState?: PluginState;
    /** 当前状态 */
    currentState: PluginState;
}
/**
 * 虚拟化配置
 */
export interface VirtualizationConfig {
    /** 每个插件项的高度（像素） */
    itemHeight: number;
    /** 可视区域外额外渲染的数量 */
    overscan?: number;
    /** 容器高度 */
    containerHeight?: number;
    /** 是否支持动态高度 */
    dynamicHeight?: boolean;
    /** 估算高度（用于动态高度） */
    estimatedHeight?: number;
}
/**
 * 性能指标
 */
export interface PerformanceMetrics {
    /** 插件注册耗时 */
    registerTime: number;
    /** 依赖解析耗时 */
    dependencyResolutionTime: number;
    /** 渲染耗时 */
    renderTime: number;
    /** 内存占用（字节） */
    memoryUsage: number;
    /** 插件数量 */
    pluginCount: number;
}
/**
 * 中间件上下文
 */
export interface MiddlewareContext {
    /** 插件配置 */
    config: PluginOption;
    /** 插件状态 */
    state: PluginState;
    /** 依赖检查结果 */
    dependencyCheck?: DependencyCheckResult;
    /** 取消注册函数 */
    cancel: () => void;
}
/**
 * 插件中间件
 */
export declare type PluginMiddleware = (context: MiddlewareContext, next: () => void) => void | Promise<void>;
/**
 * 严格类型的插件存储
 */
export interface StrictPluginStoreType {
    [section: string]: Array<PluginOption & {
        state: PluginState;
    }>;
}
/**
 * 模块管理器接口
 */
export interface IModuleManager {
    /** 注册模块 */
    registerModule(config: ModuleConfig): void;
    /** 获取模块 */
    getModule(name: string): ModuleConfig | undefined;
    /** 获取所有模块 */
    getAllModules(): ModuleConfig[];
    /** 解析模块加载顺序 */
    resolveModuleOrder(): string[];
    /** 检查模块依赖 */
    checkModuleDependencies(moduleName: string): DependencyCheckResult;
}
/**
 * 依赖解析器接口
 */
export interface IDependencyResolver {
    /** 添加插件到依赖图 */
    addPlugin(plugin: PluginOption): void;
    /** 移除插件 */
    removePlugin(name: string): void;
    /** 检查依赖 */
    checkDependencies(name: string): DependencyCheckResult;
    /** 检测循环依赖 */
    detectCircularDependency(): CircularDependencyReport;
    /** 获取加载顺序 */
    getLoadOrder(): string[];
    /** 清空缓存 */
    clearCache(): void;
}
/**
 * 生命周期管理器接口
 */
export interface IPluginLifecycle {
    /** 激活插件 */
    activate(pluginName: string): Promise<void>;
    /** 停用插件 */
    deactivate(pluginName: string): Promise<void>;
    /** 销毁插件 */
    destroy(pluginName: string): Promise<void>;
    /** 获取插件状态 */
    getState(pluginName: string): PluginState;
    /** 自动清理 */
    autoCleanup(): void;
    /** 订阅生命周期事件 */
    subscribe(callback: (event: PluginLifecycleEvent) => void): () => void;
}
/**
 * 服务元信息接口
 * @description 描述已注册服务的元数据，不包含任何业务数据
 */
export interface IServiceMeta {
    /** 服务名称（唯一标识） */
    name: string;
    /** 服务实例引用（仅存储引用，不存储业务数据） */
    instance: unknown;
    /** 所属模块 */
    module?: string;
    /** 服务版本 */
    version?: string;
    /** 服务类型标识 */
    type?: string;
    /** 服务描述 */
    description?: string;
    /** 注册时间戳 */
    registeredAt: number;
}
/**
 * 服务注册选项接口
 */
export interface IRegisterServiceOptions {
    /** 所属模块 */
    module?: string;
    /** 服务版本 */
    version?: string;
    /** 服务类型标识 */
    type?: string;
    /** 服务描述 */
    description?: string;
}
/**
 * 服务变更事件接口
 */
export interface IServiceChangeEvent {
    /** 事件类型 */
    type: 'register' | 'unregister';
    /** 服务名称 */
    name: string;
    /** 服务元信息 */
    meta?: IServiceMeta;
    /** 时间戳 */
    timestamp: number;
}
/**
 * 服务注册中心接口
 * @description 提供模块间服务发现机制，遵循"只提供机制，不存储业务数据"原则
 */
export interface IServiceRegistry {
    /** 注册服务 */
    register<T>(name: string, instance: T, options?: IRegisterServiceOptions): void;
    /** 获取服务实例 */
    getService<T>(name: string): T | undefined;
    /** 获取服务元信息 */
    getServiceMeta(name: string): IServiceMeta | undefined;
    /** 检查服务是否存在 */
    has(name: string): boolean;
    /** 注销服务 */
    unregister(name: string): boolean;
    /** 获取所有服务名称 */
    getServiceNames(): string[];
    /** 获取指定模块的服务 */
    getServicesByModule(module: string): IServiceMeta[];
    /** 订阅服务变更 */
    subscribe(listener: (event: IServiceChangeEvent) => void): () => void;
    /** 等待服务可用 */
    waitFor<T>(name: string, timeout?: number): Promise<T>;
}
/**
 * 类型守卫函数
 * @deprecated 请直接使用 PluginOption 类型
 */
export declare function isStrictPluginConfig(config: any): config is PluginOption;
export declare function isBasePluginProps(props: any): props is BasePluginProps;
