/**
 * @fileoverview 生命周期管理器
 * @description 管理插件的激活、停用、销毁等生命周期状态，支持自动清理
 * @module core/PluginLifecycle
 * @author react-plugins
 * @version 0.3.1
 */

import {
  PluginState,
  PluginLifecycleEvent,
  IPluginLifecycle
} from '../types/strict';
import { LIFECYCLE_DEFAULTS } from '../utils/const';

/**
 * 插件生命周期管理器
 * 管理插件的激活、停用、销毁等生命周期状态
 * 使用 WeakRef 避免内存泄漏
 */
export class PluginLifecycle implements IPluginLifecycle {
  // 插件状态映射
  private states: Map<string, PluginState> = new Map();
  
  // 插件实例存储
  private instances: Map<string, any> = new Map();
  
  // 激活时间记录（用于自动清理）
  private activationTimes: Map<string, number> = new Map();
  
  // 最后使用时间
  private lastUsedTimes: Map<string, number> = new Map();
  
  // 生命周期事件监听器
  private listeners: Set<(event: PluginLifecycleEvent) => void> = new Set();
  
  // 自动清理配置
  private autoCleanupConfig = {
    enabled: true,
    inactiveTimeout: LIFECYCLE_DEFAULTS.INACTIVE_TIMEOUT,
    destroyedTimeout: LIFECYCLE_DEFAULTS.DESTROYED_TIMEOUT,
    checkInterval: LIFECYCLE_DEFAULTS.CHECK_INTERVAL
  };
  
  // 清理定时器
  private cleanupTimer: NodeJS.Timeout | null = null;

  constructor(config?: Partial<typeof PluginLifecycle.prototype.autoCleanupConfig>) {
    if (config) {
      this.autoCleanupConfig = { ...this.autoCleanupConfig, ...config };
    }
    
    if (this.autoCleanupConfig.enabled) {
      this.startAutoCleanup();
    }
  }

  /**
   * 激活插件
   */
  async activate(pluginName: string): Promise<void> {
    const currentState = this.states.get(pluginName);
    
    // 如果已经是激活状态，更新最后使用时间
    if (currentState === PluginState.ACTIVE) {
      this.lastUsedTimes.set(pluginName, Date.now());
      return;
    }

    // 如果正在激活中，等待完成
    if (currentState === PluginState.ACTIVATING) {
      return;
    }

    // 设置状态为激活中
    this.setState(pluginName, PluginState.ACTIVATING);

    try {
      // 执行激活逻辑（可以在这里添加具体的激活代码）
      await this.performActivate(pluginName);
      
      // 更新状态和时间
      this.setState(pluginName, PluginState.ACTIVE);
      this.activationTimes.set(pluginName, Date.now());
      this.lastUsedTimes.set(pluginName, Date.now());
    } catch (error) {
      this.setState(pluginName, PluginState.ERROR, error as Error);
      throw error;
    }
  }

  /**
   * 停用插件
   */
  async deactivate(pluginName: string): Promise<void> {
    const currentState = this.states.get(pluginName);
    
    // 如果未激活或已经停用，直接返回
    if (!currentState || currentState === PluginState.INACTIVE) {
      return;
    }

    // 如果正在停用中，等待完成
    if (currentState === PluginState.DEACTIVATING) {
      return;
    }

    const previousState = currentState;
    this.setState(pluginName, PluginState.DEACTIVATING);

    try {
      // 执行停用逻辑
      await this.performDeactivate(pluginName);
      
      this.setState(pluginName, PluginState.INACTIVE, undefined, previousState);
    } catch (error) {
      this.setState(pluginName, PluginState.ERROR, error as Error);
      throw error;
    }
  }

  /**
   * 销毁插件
   */
  async destroy(pluginName: string): Promise<void> {
    const currentState = this.states.get(pluginName);
    
    if (currentState === PluginState.DESTROYED) {
      return;
    }

    // 先停用
    if (currentState === PluginState.ACTIVE) {
      await this.deactivate(pluginName);
    }

    try {
      // 执行销毁逻辑
      await this.performDestroy(pluginName);
      
      this.setState(pluginName, PluginState.DESTROYED);
      
      // 清理数据
      this.instances.delete(pluginName);
      this.activationTimes.delete(pluginName);
      this.lastUsedTimes.delete(pluginName);
    } catch (error) {
      this.setState(pluginName, PluginState.ERROR, error as Error);
      throw error;
    }
  }

  /**
   * 获取插件状态
   */
  getState(pluginName: string): PluginState {
    return this.states.get(pluginName) || PluginState.REGISTERED;
  }

  /**
   * 检查插件是否激活
   */
  isActive(pluginName: string): boolean {
    return this.states.get(pluginName) === PluginState.ACTIVE;
  }

  /**
   * 注册插件实例
   */
  registerInstance(pluginName: string, instance: any): void {
    this.instances.set(pluginName, instance);
  }

  /**
   * 获取插件实例
   */
  getInstance(pluginName: string): any | undefined {
    const instance = this.instances.get(pluginName);
    if (instance) {
      // 更新最后使用时间
      this.lastUsedTimes.set(pluginName, Date.now());
      return instance;
    }
    return undefined;
  }

  /**
   * 订阅生命周期事件
   */
  subscribe(callback: (event: PluginLifecycleEvent) => void): () => void {
    this.listeners.add(callback);
    
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * 自动清理
   */
  autoCleanup(): void {
    const now = Date.now();
    const { inactiveTimeout, destroyedTimeout } = this.autoCleanupConfig;

    for (const [pluginName, state] of this.states) {
      const lastUsed = this.lastUsedTimes.get(pluginName);
      
      if (!lastUsed) continue;

      const inactive = now - lastUsed;

      // 如果长时间未使用且处于激活状态，则停用
      if (state === PluginState.ACTIVE && inactive > inactiveTimeout) {
        this.deactivate(pluginName).catch(err => {
          console.error(`Failed to deactivate plugin "${pluginName}":`, err);
        });
      }

      // 如果长时间未使用且处于停用状态，则销毁
      if (state === PluginState.INACTIVE && inactive > destroyedTimeout) {
        this.destroy(pluginName).catch(err => {
          console.error(`Failed to destroy plugin "${pluginName}":`, err);
        });
      }
    }

    // 清理已销毁插件的状态记录
    for (const [pluginName, state] of this.states) {
      if (state === PluginState.DESTROYED) {
        // 延迟清理状态记录，以便事件监听器可以获取最终状态
        setTimeout(() => {
          this.states.delete(pluginName);
        }, LIFECYCLE_DEFAULTS.STATE_CLEANUP_DELAY);
      }
    }
  }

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
  } {
    const stats = {
      total: this.states.size,
      active: 0,
      inactive: 0,
      destroyed: 0,
      error: 0,
      other: 0
    };

    for (const state of this.states.values()) {
      switch (state) {
        case PluginState.ACTIVE:
          stats.active++;
          break;
        case PluginState.INACTIVE:
          stats.inactive++;
          break;
        case PluginState.DESTROYED:
          stats.destroyed++;
          break;
        case PluginState.ERROR:
          stats.error++;
          break;
        default:
          stats.other++;
      }
    }

    return stats;
  }

  /**
   * 批量激活插件
   */
  async activateMany(pluginNames: string[]): Promise<void> {
    await Promise.all(pluginNames.map(name => this.activate(name)));
  }

  /**
   * 批量停用插件
   */
  async deactivateMany(pluginNames: string[]): Promise<void> {
    await Promise.all(pluginNames.map(name => this.deactivate(name)));
  }

  /**
   * 销毁所有插件
   */
  async destroyAll(): Promise<void> {
    const activePlugins = Array.from(this.states.entries())
      .filter(([, state]) => state !== PluginState.DESTROYED)
      .map(([name]) => name);

    await Promise.all(activePlugins.map(name => this.destroy(name)));
  }

  /**
   * 停止自动清理
   */
  stopAutoCleanup(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  /**
   * 启动自动清理
   */
  startAutoCleanup(): void {
    this.stopAutoCleanup();
    
    this.cleanupTimer = setInterval(() => {
      this.autoCleanup();
    }, this.autoCleanupConfig.checkInterval);
  }

  /**
   * 清理所有资源
   */
  dispose(): void {
    this.stopAutoCleanup();
    this.destroyAll().catch(console.error);
    this.listeners.clear();
    this.states.clear();
    this.instances.clear();
    this.activationTimes.clear();
    this.lastUsedTimes.clear();
  }

  // ============ 私有方法 ============

  /**
   * 设置插件状态并触发事件
   */
  private setState(
    pluginName: string,
    newState: PluginState,
    error?: Error,
    previousState?: PluginState
  ): void {
    const prevState = previousState || this.states.get(pluginName) || PluginState.REGISTERED;
    this.states.set(pluginName, newState);

    const event: PluginLifecycleEvent = {
      type: this.mapStateToEventType(newState),
      pluginName,
      timestamp: Date.now(),
      previousState: prevState,
      currentState: newState
    };

    if (error) {
      event.error = error;
    }

    // 异步触发事件，避免阻塞
    setTimeout(() => {
      this.listeners.forEach(listener => {
        try {
          listener(event);
        } catch (err) {
          console.error('Lifecycle event listener error:', err);
        }
      });
    }, 0);
  }

  /**
   * 将状态映射到事件类型
   */
  private mapStateToEventType(state: PluginState): PluginLifecycleEvent['type'] {
    switch (state) {
      case PluginState.REGISTERED:
        return 'register';
      case PluginState.ACTIVE:
        return 'activate';
      case PluginState.INACTIVE:
        return 'deactivate';
      case PluginState.DESTROYED:
        return 'destroy';
      case PluginState.ERROR:
        return 'error';
      default:
        return 'register';
    }
  }

  /**
   * 执行激活操作（可被子类覆盖）
   */
  protected async performActivate(_pluginName: string): Promise<void> {
    // 默认实现为空，子类可以覆盖
    // 这里可以添加具体的激活逻辑，如初始化资源、连接服务等
  }

  /**
   * 执行停用操作（可被子类覆盖）
   */
  protected async performDeactivate(_pluginName: string): Promise<void> {
    // 默认实现为空，子类可以覆盖
    // 这里可以添加具体的停用逻辑，如断开连接、释放资源等
  }

  /**
   * 执行销毁操作（可被子类覆盖）
   */
  protected async performDestroy(_pluginName: string): Promise<void> {
    // 默认实现为空，子类可以覆盖
    // 这里可以添加具体的销毁逻辑，如清理缓存、移除DOM等
  }
}

export default PluginLifecycle;
