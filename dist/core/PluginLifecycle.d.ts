/**
 * @fileoverview 生命周期管理器
 * @description 管理插件的激活、停用、销毁等生命周期状态，支持自动清理
 * @module core/PluginLifecycle
 * @author react-plugins
 * @version 0.3.1
 */
import { PluginState, PluginLifecycleEvent, IPluginLifecycle } from '../types/strict';
/**
 * 插件生命周期管理器
 * 管理插件的激活、停用、销毁等生命周期状态
 * 使用 WeakRef 避免内存泄漏
 */
export declare class PluginLifecycle implements IPluginLifecycle {
    private states;
    private instances;
    private activationTimes;
    private lastUsedTimes;
    private listeners;
    private autoCleanupConfig;
    private cleanupTimer;
    constructor(config?: Partial<typeof PluginLifecycle.prototype.autoCleanupConfig>);
    /**
     * 激活插件
     */
    activate(pluginName: string): Promise<void>;
    /**
     * 停用插件
     */
    deactivate(pluginName: string): Promise<void>;
    /**
     * 销毁插件
     */
    destroy(pluginName: string): Promise<void>;
    /**
     * 获取插件状态
     */
    getState(pluginName: string): PluginState;
    /**
     * 检查插件是否激活
     */
    isActive(pluginName: string): boolean;
    /**
     * 注册插件实例
     */
    registerInstance(pluginName: string, instance: any): void;
    /**
     * 获取插件实例
     */
    getInstance(pluginName: string): any | undefined;
    /**
     * 订阅生命周期事件
     */
    subscribe(callback: (event: PluginLifecycleEvent) => void): () => void;
    /**
     * 自动清理
     */
    autoCleanup(): void;
    /**
     * 获取所有插件的状态统计
     */
    getStats(): {
        total: number;
        active: number;
        inactive: number;
        destroyed: number;
        error: number;
        other: number;
    };
    /**
     * 批量激活插件
     */
    activateMany(pluginNames: string[]): Promise<void>;
    /**
     * 批量停用插件
     */
    deactivateMany(pluginNames: string[]): Promise<void>;
    /**
     * 销毁所有插件
     */
    destroyAll(): Promise<void>;
    /**
     * 停止自动清理
     */
    stopAutoCleanup(): void;
    /**
     * 启动自动清理
     */
    startAutoCleanup(): void;
    /**
     * 清理所有资源
     */
    dispose(): void;
    /**
     * 设置插件状态并触发事件
     */
    private setState;
    /**
     * 将状态映射到事件类型
     */
    private mapStateToEventType;
    /**
     * 执行激活操作（可被子类覆盖）
     */
    protected performActivate(_pluginName: string): Promise<void>;
    /**
     * 执行停用操作（可被子类覆盖）
     */
    protected performDeactivate(_pluginName: string): Promise<void>;
    /**
     * 执行销毁操作（可被子类覆盖）
     */
    protected performDestroy(_pluginName: string): Promise<void>;
}
export default PluginLifecycle;
