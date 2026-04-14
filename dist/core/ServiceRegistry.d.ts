/**
 * @fileoverview 服务注册中心
 * @description 提供模块间服务发现机制，只存储服务实例引用，不存储业务数据
 * @module core/ServiceRegistry
 * @author react-plugins
 * @version 0.3.1
 */
/**
 * 服务元信息
 * @description 描述已注册服务的元数据，不包含任何业务数据
 */
export interface ServiceMeta {
    /** 服务名称（唯一标识） */
    name: string;
    /** 服务实例引用（仅存储引用，不存储业务数据） */
    instance: unknown;
    /** 所属模块 */
    module?: string;
    /** 服务版本 */
    version?: string;
    /** 服务类型标识（便于类型推断） */
    type?: string;
    /** 服务描述 */
    description?: string;
    /** 注册时间戳 */
    registeredAt: number;
}
/**
 * 服务注册选项
 */
export interface RegisterServiceOptions {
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
 * 服务变更事件
 */
export interface ServiceChangeEvent {
    /** 事件类型 */
    type: 'register' | 'unregister';
    /** 服务名称 */
    name: string;
    /** 服务元信息（unregister 时可能为 undefined） */
    meta?: ServiceMeta;
    /** 时间戳 */
    timestamp: number;
}
/**
 * 服务注册监听器
 */
export declare type ServiceChangeListener = (event: ServiceChangeEvent) => void;
/**
 * 服务注册中心
 *
 * 设计原则：
 * - ✅ 只存储服务实例的引用（指针）
 * - ✅ 提供服务注册、发现、注销机制
 * - ✅ 与模块系统联动，追踪服务来源
 * - ❌ 禁止存储业务数据（如用户信息、token、配置等）
 *
 * @example
 * // 注册服务
 * serviceRegistry.register('userService', userService, { module: 'user' })
 *
 * // 获取服务
 * const userService = serviceRegistry.getService<UserService>('userService')
 *
 * // 检查服务是否存在
 * if (serviceRegistry.has('userService')) { ... }
 */
export declare class ServiceRegistry {
    /** 服务存储（name -> ServiceMeta） */
    private services;
    /** 变更监听器 */
    private listeners;
    /**
     * 注册服务
     *
     * @param name - 服务名称（唯一标识）
     * @param instance - 服务实例（仅存储引用）
     * @param options - 注册选项
     *
     * @example
     * serviceRegistry.register('userService', userService, {
     *   module: 'user',
     *   version: '1.0.0'
     * })
     */
    register<T>(name: string, instance: T, options?: RegisterServiceOptions): void;
    /**
     * 获取服务实例
     *
     * @param name - 服务名称
     * @returns 服务实例，不存在则返回 undefined
     *
     * @example
     * const userService = serviceRegistry.getService<UserService>('userService')
     * if (userService) {
     *   const user = await userService.getCurrentUser()
     * }
     */
    getService<T>(name: string): T | undefined;
    /**
     * 获取服务元信息
     *
     * @param name - 服务名称
     * @returns 服务元信息，不存在则返回 undefined
     */
    getServiceMeta(name: string): ServiceMeta | undefined;
    /**
     * 检查服务是否存在
     *
     * @param name - 服务名称
     * @returns 是否存在
     */
    has(name: string): boolean;
    /**
     * 注销服务
     *
     * @param name - 服务名称
     * @returns 是否成功注销
     */
    unregister(name: string): boolean;
    /**
     * 获取所有已注册的服务名称
     *
     * @returns 服务名称列表
     */
    getServiceNames(): string[];
    /**
     * 获取指定模块的所有服务
     *
     * @param module - 模块名称
     * @returns 服务元信息列表
     */
    getServicesByModule(module: string): ServiceMeta[];
    /**
     * 获取所有服务的元信息
     *
     * @returns 服务元信息列表
     */
    getAllServices(): ServiceMeta[];
    /**
     * 订阅服务变更事件
     *
     * @param listener - 监听器函数
     * @returns 取消订阅函数
     */
    subscribe(listener: ServiceChangeListener): () => void;
    /**
     * 等待服务可用
     *
     * @param name - 服务名称
     * @param timeout - 超时时间（毫秒），默认 5000ms
     * @returns Promise，成功返回服务实例，超时抛出错误
     *
     * @example
     * // 等待服务注册完成
     * const userService = await serviceRegistry.waitFor('userService')
     */
    waitFor<T>(name: string, timeout?: number): Promise<T>;
    /**
     * 清空所有服务
     * @description 仅用于测试或清理场景，生产环境慎用
     */
    clear(): void;
    /**
     * 获取服务统计信息
     *
     * @returns 统计信息
     */
    getStats(): {
        total: number;
        byModule: Record<string, number>;
    };
    /**
     * 通知监听器
     */
    private notifyListeners;
}
/**
 * 全局服务注册中心实例
 * @description 单例模式，确保全局唯一
 */
export declare const serviceRegistry: ServiceRegistry;
export default ServiceRegistry;
