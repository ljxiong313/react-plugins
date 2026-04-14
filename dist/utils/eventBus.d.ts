/**
 * @fileoverview 事件总线
 * @description 插件间通信的发布/订阅系统，支持命名空间隔离
 * @module utils/eventBus
 * @author react-plugins
 * @version 0.3.1
 */
export declare type EventCallback = (data: any) => void;
/**
 * 优化的事件总线
 * 特性：
 * 1. 使用命名空间隔离事件
 * 2. 支持 WeakRef 自动清理
 * 3. 批量事件处理
 * 4. 性能监控
 */
export declare class EventBus {
    private events;
    private namespaces;
    private metrics;
    /**
     * 监听事件
     * @param event 事件名称
     * @param callback 回调函数
     * @param options 选项（once: 只监听一次, namespace: 命名空间）
     */
    on(event: string, callback: EventCallback, options?: {
        once?: boolean;
        namespace?: string;
    }): () => void;
    /**
     * 只监听一次事件
     */
    once(event: string, callback: EventCallback, namespace?: string): () => void;
    /**
     * 取消监听事件
     */
    off(event: string, callback: EventCallback): void;
    /**
     * 取消命名空间下的所有监听
     */
    offNamespace(namespace: string): void;
    /**
     * 触发事件
     */
    emit(event: string, data?: any): void;
    /**
     * 批量触发事件
     */
    emitBatch(events: Array<{
        event: string;
        data?: any;
    }>): void;
    /**
     * 触发命名空间下的事件
     */
    emitNamespace(namespace: string, data?: any): void;
    /**
     * 获取指定事件的监听器数量
     */
    listenerCount(event?: string): number;
    /**
     * 获取所有已注册的事件名称
     */
    eventNames(): string[];
    /**
     * 获取所有命名空间
     */
    getNamespaces(): string[];
    /**
     * 获取性能指标
     */
    getMetrics(): {
        emitCount: number;
        listenerCount: number;
        errorCount: number;
        eventTypes: number;
        namespaces: number;
    };
    /**
     * 重置性能指标
     */
    resetMetrics(): void;
    /**
     * 移除所有事件监听器
     */
    removeAllListeners(): void;
    /**
     * 清理空的事件和过期的监听器
     */
    cleanup(): void;
    /**
     * 定期清理（每100次emit检查一次）
     */
    private maybeCleanup;
}
/**
 * 全局事件总线实例
 */
export declare const globalEventBus: EventBus;
export default EventBus;
