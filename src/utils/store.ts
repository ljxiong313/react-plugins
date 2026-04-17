/**
 * @fileoverview 插件存储类
 * @description 管理插件的注册、获取、移除等操作，集成新架构组件
 * @module utils/store
 * @author react-plugins
 * @version 0.3.1
 */

import { ComponentType, ReactElement } from 'react';
import { PluginStoreType, PluginOption, PluginStatus, PluginEventCallback } from '../types';
import { BasePluginProps } from '../types/strict';
import { EventBus } from './eventBus';
import { DependencyResolver } from '../core/DependencyResolver';
import { PluginLifecycle } from '../core/PluginLifecycle';
import { ModuleManager } from '../core/ModuleManager';
import { CircularDependencyDetector } from '../core/CircularDependencyDetector';
import { LOG_PREFIXES } from './const';
import {
  PluginState,
  CircularDependencyReport
} from '../types/strict';
import { PluginDependencyError, PluginCircularDependencyError } from './pluginErrors';

export interface RegisterPluginOptions {
  // 必需属性
  component: ComponentType<BasePluginProps> | ReactElement;
  name: string;
  module: string;
  section: string;
  
  // 推荐属性
  version?: string;
  displayName?: string;
  description?: string;
  dependencies?: string[];
  auto?: boolean;
  before?: string;
  after?: string;
  
  // 完整属性
  lazy?: boolean;
  permissions?: string[];
  roles?: string[];
  placeholder?: ComponentType;
  errorBoundary?: ComponentType<{ error: Error; reset: () => void }>;
  throwOnError?: boolean;
  memoryBudget?: number;
  renderBudget?: number;
  lifecycle?: {
    beforeActivate?: () => boolean | Promise<boolean>;
    onActivate?: () => void | Promise<void>;
    beforeDeactivate?: () => boolean | Promise<boolean>;
    onDeactivate?: () => void | Promise<void>;
    onDestroy?: () => void;
  };
  i18n?: {
    languages: string[];
  };
  tags?: string[];
  debug?: {
    verbose?: boolean;
    performance?: boolean;
  };
}

/**
 * 增强版 PluginStore
 * 集成新架构：模块管理、增量依赖解析、生命周期管理、循环依赖检测
 */
export class PluginStore {
  private sections: PluginStoreType = {};
  private listeners: Array<(sections: PluginStoreType) => void> = [];
  private eventBus: EventBus = new EventBus();
  
  // 新架构组件
  private moduleManager: ModuleManager;
  private dependencyResolver: DependencyResolver;
  private lifecycle: PluginLifecycle;
  private circularDetector: CircularDependencyDetector;
  
  // 严格类型插件存储
  private strictPlugins: Map<string, PluginOption> = new Map();
  
  // 性能指标
  private metrics = {
    registerCount: 0,
    errorCount: 0,
    lastCleanup: Date.now()
  };

  constructor(options?: {
    moduleManager?: ModuleManager;
    dependencyResolver?: DependencyResolver;
    lifecycle?: PluginLifecycle;
  }) {
    this.moduleManager = options?.moduleManager || new ModuleManager();
    this.dependencyResolver = options?.dependencyResolver || new DependencyResolver();
    this.lifecycle = options?.lifecycle || new PluginLifecycle();
    this.circularDetector = new CircularDependencyDetector();
    
    // 监听生命周期事件
    this.lifecycle.subscribe((event) => {
      this.eventBus.emit('plugin:lifecycle', event);
    });
  }

  // ==================== 事件系统 ====================

  on(event: string, callback: PluginEventCallback, namespace?: string): () => void {
    return this.eventBus.on(event, callback, { namespace });
  }

  once(event: string, callback: PluginEventCallback, namespace?: string): () => void {
    return this.eventBus.once(event, callback, namespace);
  }

  off(event: string, callback: PluginEventCallback): void {
    this.eventBus.off(event, callback);
  }

  offNamespace(namespace: string): void {
    this.eventBus.offNamespace(namespace);
  }

  emit(event: string, data?: any): void {
    this.eventBus.emit(event, data);
  }

  broadcast(section: string, event: string, data?: any): void {
    this.eventBus.emit(`section:${section}:${event}`, data);
    this.eventBus.emit(event, { section, data });
  }

  getEventBus(): EventBus {
    return this.eventBus;
  }

  // ==================== 模块管理 ====================

  registerModule(config: { name: string; version: string; dependencies?: string[] }): void {
    this.moduleManager.registerModule(config);
  }

  getModule(name: string) {
    return this.moduleManager.getModule(name);
  }

  // ==================== 插件订阅 ====================

  subscribe(listener: (sections: PluginStoreType) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((current) => current !== listener);
    };
  }

  // ==================== 插件注册（兼容旧版 API + 新架构） ====================

  registerPlugin(
    section: string,
    component: ComponentType<BasePluginProps> | ReactElement,
    name: string
  ): void;

  registerPlugin(
    section: string,
    options: RegisterPluginOptions
  ): void;

  registerPlugin<TDeps extends string = string>(
    section: string,
    config: PluginOption
  ): void;

  registerPlugin(
    section: string,
    componentOrOptions: ComponentType<BasePluginProps> | ReactElement | RegisterPluginOptions | PluginOption,
    name?: string
  ): void {
    this.metrics.registerCount++;
    
    let pluginConfig: PluginOption;
    let strictConfig: PluginOption | undefined;

    // 处理严格类型配置（现在 PluginOption 就是 PluginType）
    if (this.isStrictPluginConfig(componentOrOptions)) {
      strictConfig = componentOrOptions as PluginOption;
      pluginConfig = { ...strictConfig };
      name = strictConfig.name;
      
      // 添加到严格类型存储
      if (name) {
        this.strictPlugins.set(name, strictConfig);
        this.dependencyResolver.addPlugin(strictConfig);
        this.circularDetector.addPlugin(strictConfig);
      }
    } else if (
      typeof componentOrOptions === 'object' &&
      componentOrOptions !== null &&
      'component' in componentOrOptions &&
      'name' in componentOrOptions
    ) {
      // 处理 RegisterPluginOptions
      const options = componentOrOptions as RegisterPluginOptions;
      pluginConfig = {
        component: options.component,
        name: options.name,
        version: options.version,
        dependencies: options.dependencies,
        auto: options.auto,
        before: options.before,
        after: options.after
      };
      name = options.name;
    } else {
      // 处理传统参数形式
      if (!name) {
        throw new Error('Plugin name is required');
      }
      pluginConfig = {
        component: componentOrOptions as ComponentType<BasePluginProps> | ReactElement,
        name
      };
    }

    const pluginStore = this.sections[section] || [];

    // 使用新的依赖解析器检查依赖
    if (strictConfig && strictConfig.dependencies) {
      // 检测循环依赖
      const cycles = this.circularDetector.detectForPlugin(name!);
      if (cycles.length > 0) {
        const error = new PluginCircularDependencyError(section, name!, cycles[0]);
        this.metrics.errorCount++;
        if (strictConfig.throwOnError !== false) {
          throw error;
        }
        console.error(error.message);
        return;
      }

      // 检查依赖
      const depCheck = this.dependencyResolver.checkDependencies(name!);
      if (!depCheck.satisfied) {
        const error = new PluginDependencyError(section, name!, depCheck.missing);
        this.metrics.errorCount++;
        if (strictConfig.throwOnError !== false) {
          throw error;
        }
        console.warn(error.message);
      }
    }

    // 更新或添加插件
    const existingIndex = pluginStore.findIndex((current) => current.name === name);
    if (existingIndex !== -1) {
      pluginStore[existingIndex] = pluginConfig;
    } else {
      pluginStore.push(pluginConfig);
    }
    this.sections[section] = pluginStore;

    // 激活插件（如果配置了自动激活）
    if (strictConfig?.lazy !== true) {
      this.lifecycle.activate(name!).catch((err) => {
        console.error(`Failed to activate plugin "${name}":`, err);
      });
    }

    // 触发事件
    this.eventBus.emit('plugin:registered', { section, name, plugin: pluginConfig });
    this.listeners.forEach((listener) => listener(this.sections));
  }

  // ==================== 插件移除 ====================

  removePlugin(section: string, name: string): void {
    const pluginStore = this.sections[section] || [];
    this.sections[section] = pluginStore.filter((current) => current.name !== name);

    // 清理新架构数据
    this.strictPlugins.delete(name);
    this.dependencyResolver.removePlugin(name);
    this.circularDetector.removePlugin(name);
    this.lifecycle.destroy(name).catch(console.error);

    this.eventBus.emit('plugin:removed', { section, name });
    this.listeners.forEach((listener) => listener(this.sections));
  }

  // ==================== 插件查询 ====================

  getPluginsForSection(section: string): Array<ComponentType<BasePluginProps> | ReactElement> {
    const pluginStore = this.sections[section];
    if (!pluginStore || pluginStore.length < 1) {
      return [];
    }

    // 检查 auto 插件数量
    const autoPlugins = pluginStore.filter(p => p.auto === true);
    if (autoPlugins.length > 1) {
      console.warn(
        `[PluginStore] Section "${section}" 中有 ${autoPlugins.length} 个自动加载(auto=true)的插件，可能会影响性能。建议：\n` +
        `  1. 将非关键插件的 auto 设为 false，改为按需加载\n` +
        `  2. 使用 before/after 控制加载顺序，替代 auto\n` +
        `  3. 考虑合并相关插件减少渲染次数\n` +
        `  当前 auto 插件：${autoPlugins.map(p => p.name).join(', ')}`
      );
    }

    // 使用新的依赖解析器获取加载顺序
    const loadOrder = this.dependencyResolver.getLoadOrder();
    const orderedPlugins = this.sortPluginsByOrder(pluginStore, loadOrder);

    // 使用 before/after 进行排序
    const sortedByPosition = this.sortPluginsByPosition(orderedPlugins);

    return sortedByPosition.map((a) => a.component);
  }

  getPluginMetadataForSection(section: string): PluginOption[] {
    return this.sections[section] || [];
  }

  getPluginInfo(section: string, name: string): PluginOption | undefined {
    const pluginStore = this.sections[section] || [];
    return pluginStore.find((p) => p.name === name);
  }

  getStrictPlugin(name: string): PluginOption | undefined {
    return this.strictPlugins.get(name);
  }

  // ==================== 插件状态 ====================

  getPluginStatus(section: string, name: string): PluginStatus | undefined {
    const plugin = this.getPluginInfo(section, name);
    if (!plugin) {
      return undefined;
    }

    const depCheck = this.dependencyResolver.checkDependencies(name);
    const cycleReport = this.circularDetector.detectForPlugin(name);

    return {
      loaded: this.lifecycle.getState(name) === PluginState.ACTIVE,
      version: plugin.version,
      dependencies: {
        satisfied: depCheck.satisfied && cycleReport.length === 0,
        missing: depCheck.missing,
        optionalMissing: depCheck.optionalMissing,
        circular: cycleReport.length > 0
      }
    };
  }

  getPluginState(name: string): PluginState {
    return this.lifecycle.getState(name);
  }

  async activatePlugin(name: string): Promise<void> {
    await this.lifecycle.activate(name);
  }

  async deactivatePlugin(name: string): Promise<void> {
    await this.lifecycle.deactivate(name);
  }

  // ==================== 循环依赖检测 ====================

  detectCircularDependencies(): CircularDependencyReport {
    return this.circularDetector.detectAtRuntime();
  }

  getCircularDependencyReport() {
    return this.circularDetector.generateReport();
  }

  // ==================== 性能与诊断 ====================

  getMetrics() {
    return {
      ...this.metrics,
      eventBus: this.eventBus.getMetrics(),
      lifecycle: this.lifecycle.getStats(),
      dependencyGraph: this.dependencyResolver.getGraphInfo()
    };
  }

  cleanup(): void {
    this.eventBus.cleanup();
    this.lifecycle.autoCleanup();
    this.metrics.lastCleanup = Date.now();
  }

  dispose(): void {
    this.lifecycle.dispose();
    this.eventBus.removeAllListeners();
    this.listeners = [];
    this.sections = {};
    this.strictPlugins.clear();
    this.dependencyResolver.clear();
  }

  // ==================== 兼容旧 API ====================

  getSections(): string[] {
    return Object.keys(this.sections);
  }

  hasPlugin(section: string, name: string): boolean {
    const pluginStore = this.sections[section] || [];
    return pluginStore.some((p) => p.name === name);
  }

  // ==================== 私有方法 ====================

  /**
   * 检查是否为完整的插件配置（包含 section 等必需属性）
   * 用于区分简单配置和完整配置
   */
  private isStrictPluginConfig(config: any): config is PluginOption {
    return (
      config &&
      typeof config === 'object' &&
      'component' in config &&
      'name' in config
    );
  }

  private sortPluginsByOrder(
    plugins: PluginOption[],
    loadOrder: string[]
  ): PluginOption[] {
    const orderMap = new Map(loadOrder.map((name, index) => [name, index]));
    
    return [...plugins].sort((a, b) => {
      const orderA = orderMap.get(a.name || '') ?? Infinity;
      const orderB = orderMap.get(b.name || '') ?? Infinity;
      return orderA - orderB;
    });
  }

  /**
   * 根据 before/after 属性对插件进行排序
   * 使用拓扑排序确保相对位置关系
   */
  private sortPluginsByPosition(plugins: PluginOption[]): PluginOption[] {
    // 如果没有 before/after 配置，直接返回原数组
    const hasPositionConfig = plugins.some(p => p.before || p.after);
    if (!hasPositionConfig) {
      return plugins;
    }

    // 构建依赖图
    const graph = new Map<string, Set<string>>();
    const inDegree = new Map<string, number>();
    const pluginMap = new Map<string, PluginOption>();

    // 初始化
    plugins.forEach(p => {
      if (p.name) {
        graph.set(p.name, new Set());
        inDegree.set(p.name, 0);
        pluginMap.set(p.name, p);
      }
    });

    // 构建边关系
    plugins.forEach(p => {
      if (!p.name) return;

      if (p.before) {
        // p 应该在 target 之前 => target 依赖 p
        if (graph.has(p.before)) {
          graph.get(p.name)!.add(p.before);
          inDegree.set(p.before, (inDegree.get(p.before) || 0) + 1);
        }
      }

      if (p.after) {
        // p 应该在 target 之后 => p 依赖 target
        if (graph.has(p.after)) {
          graph.get(p.after)!.add(p.name);
          inDegree.set(p.name, (inDegree.get(p.name) || 0) + 1);
        }
      }
    });

    // 拓扑排序
    const result: PluginOption[] = [];
    const queue: string[] = [];

    // 找到入度为 0 的节点
    inDegree.forEach((degree, name) => {
      if (degree === 0) {
        queue.push(name);
      }
    });

    while (queue.length > 0) {
      const name = queue.shift()!;
      const plugin = pluginMap.get(name);
      if (plugin) {
        result.push(plugin);
      }

      // 减少邻接节点的入度
      graph.get(name)!.forEach(next => {
        const newDegree = (inDegree.get(next) || 0) - 1;
        inDegree.set(next, newDegree);
        if (newDegree === 0) {
          queue.push(next);
        }
      });
    }

    // 检测循环依赖
    if (result.length !== pluginMap.size) {
      console.warn(`${LOG_PREFIXES.PLUGIN_STORE} 插件位置配置存在循环依赖，部分插件可能无法正确排序`);
      // 返回原始数组，保持原有顺序
      return plugins;
    }

    return result;
  }
}

export default PluginStore;
