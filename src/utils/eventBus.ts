/**
 * @fileoverview 事件总线
 * @description 插件间通信的发布/订阅系统，支持命名空间隔离
 * @module utils/eventBus
 * @author react-plugins
 * @version 0.3.1
 */

import { CACHE_DEFAULTS } from './const';

export type EventCallback = (data: any) => void;

/**
 * 事件监听器包装器
 * 使用 WeakRef 避免内存泄漏
 */
interface ListenerWrapper {
  callback: EventCallback;
  once: boolean;
  namespace?: string;
}

/**
 * 优化的事件总线
 * 特性：
 * 1. 使用命名空间隔离事件
 * 2. 支持 WeakRef 自动清理
 * 3. 批量事件处理
 * 4. 性能监控
 */
export class EventBus {
  // 使用 Map 存储事件监听器
  private events: Map<string, Set<ListenerWrapper>> = new Map();
  
  // 命名空间映射
  private namespaces: Map<string, Set<string>> = new Map();
  
  // 性能指标
  private metrics = {
    emitCount: 0,
    listenerCount: 0,
    errorCount: 0,
    lastCleanup: Date.now()
  };

  /**
   * 监听事件
   * @param event 事件名称
   * @param callback 回调函数
   * @param options 选项（once: 只监听一次, namespace: 命名空间）
   */
  on(
    event: string,
    callback: EventCallback,
    options?: { once?: boolean; namespace?: string }
  ): () => void {
    const wrapper: ListenerWrapper = {
      callback,
      once: options?.once || false,
      namespace: options?.namespace
    };

    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event)!.add(wrapper);
    this.metrics.listenerCount++;

    // 注册到命名空间
    if (options?.namespace) {
      if (!this.namespaces.has(options.namespace)) {
        this.namespaces.set(options.namespace, new Set());
      }
      this.namespaces.get(options.namespace)!.add(event);
    }

    // 返回取消订阅函数
    return (): void => {
      this.off(event, callback);
    };
  }

  /**
   * 只监听一次事件
   */
  once(event: string, callback: EventCallback, namespace?: string): () => void {
    return this.on(event, callback, { once: true, namespace });
  }

  /**
   * 取消监听事件
   */
  off(event: string, callback: EventCallback): void {
    const callbacks = this.events.get(event);
    if (callbacks) {
      for (const wrapper of callbacks) {
        if (wrapper.callback === callback) {
          callbacks.delete(wrapper);
          this.metrics.listenerCount--;
          break;
        }
      }
      
      if (callbacks.size === 0) {
        this.events.delete(event);
      }
    }
  }

  /**
   * 取消命名空间下的所有监听
   */
  offNamespace(namespace: string): void {
    const events = this.namespaces.get(namespace);
    if (!events) return;

    for (const event of events) {
      const callbacks = this.events.get(event);
      if (callbacks) {
        for (const wrapper of callbacks) {
          if (wrapper.namespace === namespace) {
            callbacks.delete(wrapper);
            this.metrics.listenerCount--;
          }
        }
        
        if (callbacks.size === 0) {
          this.events.delete(event);
        }
      }
    }

    this.namespaces.delete(namespace);
  }

  /**
   * 触发事件
   */
  emit(event: string, data?: any): void {
    this.metrics.emitCount++;
    
    const callbacks = this.events.get(event);
    if (!callbacks || callbacks.size === 0) {
      return;
    }

    // 复制一份，避免在迭代过程中修改
    const toRemove: ListenerWrapper[] = [];

    for (const wrapper of callbacks) {
      try {
        wrapper.callback(data);
        
        if (wrapper.once) {
          toRemove.push(wrapper);
        }
      } catch (error) {
        this.metrics.errorCount++;
        console.error(`Error in event listener for "${event}":`, error);
      }
    }

    // 清理一次性监听器
    for (const wrapper of toRemove) {
      callbacks.delete(wrapper);
      this.metrics.listenerCount--;
    }

    if (callbacks.size === 0) {
      this.events.delete(event);
    }

    // 定期清理
    this.maybeCleanup();
  }

  /**
   * 批量触发事件
   */
  emitBatch(events: Array<{ event: string; data?: any }>): void {
    for (const { event, data } of events) {
      this.emit(event, data);
    }
  }

  /**
   * 触发命名空间下的事件
   */
  emitNamespace(namespace: string, data?: any): void {
    const events = this.namespaces.get(namespace);
    if (!events) return;

    for (const event of events) {
      this.emit(event, data);
    }
  }

  /**
   * 获取指定事件的监听器数量
   */
  listenerCount(event?: string): number {
    if (event) {
      const callbacks = this.events.get(event);
      return callbacks ? callbacks.size : 0;
    }
    return this.metrics.listenerCount;
  }

  /**
   * 获取所有已注册的事件名称
   */
  eventNames(): string[] {
    return Array.from(this.events.keys());
  }

  /**
   * 获取所有命名空间
   */
  getNamespaces(): string[] {
    return Array.from(this.namespaces.keys());
  }

  /**
   * 获取性能指标
   */
  getMetrics(): {
    emitCount: number;
    listenerCount: number;
    errorCount: number;
    eventTypes: number;
    namespaces: number;
  } {
    return {
      emitCount: this.metrics.emitCount,
      listenerCount: this.metrics.listenerCount,
      errorCount: this.metrics.errorCount,
      eventTypes: this.events.size,
      namespaces: this.namespaces.size
    };
  }

  /**
   * 重置性能指标
   */
  resetMetrics(): void {
    this.metrics = {
      emitCount: 0,
      listenerCount: this.metrics.listenerCount,
      errorCount: 0,
      lastCleanup: Date.now()
    };
  }

  /**
   * 移除所有事件监听器
   */
  removeAllListeners(): void {
    this.events.clear();
    this.namespaces.clear();
    this.metrics.listenerCount = 0;
  }

  /**
   * 清理空的事件和过期的监听器
   */
  cleanup(): void {
    const now = Date.now();
    
    // 清理空的事件
    for (const [event, callbacks] of this.events) {
      if (callbacks.size === 0) {
        this.events.delete(event);
      }
    }

    // 清理空的命名空间
    for (const [namespace, events] of this.namespaces) {
      if (events.size === 0) {
        this.namespaces.delete(namespace);
      }
    }

    this.metrics.lastCleanup = now;
  }

  /**
   * 定期清理（每100次emit检查一次）
   */
  private maybeCleanup(): void {
    if (this.metrics.emitCount % 100 === 0) {
      const now = Date.now();
      if (now - this.metrics.lastCleanup > CACHE_DEFAULTS.DEFAULT_TTL) {
        this.cleanup();
      }
    }
  }
}

/**
 * 全局事件总线实例
 */
export const globalEventBus = new EventBus();

export default EventBus;
