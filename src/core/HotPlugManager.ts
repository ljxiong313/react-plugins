/**
 * @fileoverview 热插拔管理器
 * @description 支持动态检测、加载、卸载子模块插件，实现 Base + 子模块架构
 * @module core/HotPlugManager
 * @author react-plugins
 * @version 0.3.1
 */

import { PluginStore } from '../utils/store';
import { ModuleManager } from './ModuleManager';
import { PluginOption } from '../types';
import { HOTPLUG_DEFAULTS, PATHS, LOG_PREFIXES } from '../utils/const';

/**
 * 插件热插拔管理器
 * 支持动态检测、加载、卸载子模块插件
 */
export class HotPlugManager {
  private store: PluginStore;
  private moduleManager: ModuleManager;
  
  // 已注册的模块
  private registeredModules: Map<string, ModuleRegistration> = new Map();
  
  // 检测配置
  private detectionConfig: DetectionConfig;
  
  // 检测定时器
  private detectionTimer: number | null = null;

  constructor(
    store: PluginStore,
    moduleManager: ModuleManager,
    config: DetectionConfig = {}
  ) {
    this.store = store;
    this.moduleManager = moduleManager;
    this.detectionConfig = {
      interval: HOTPLUG_DEFAULTS.INTERVAL,
      autoRegister: HOTPLUG_DEFAULTS.AUTO_REGISTER,
      autoUnregister: HOTPLUG_DEFAULTS.AUTO_UNREGISTER,
      silent: false,
      ...config
    };
  }

  /**
   * 启动自动检测
   */
  startDetection(): void {
    if (this.detectionTimer) return;
    
    this.detectionTimer = setInterval(() => {
      this.detectModules();
    }, this.detectionConfig.interval);
    
    // 立即执行一次检测
    this.detectModules();
    
    if (!this.detectionConfig.silent) {
      console.log(`${LOG_PREFIXES.HOTPLUG} 模块自动检测已启动`);
    }
  }

  /**
   * 停止自动检测
   */
  stopDetection(): void {
    if (this.detectionTimer) {
      clearInterval(this.detectionTimer);
      this.detectionTimer = null;
      
      if (!this.detectionConfig.silent) {
        console.log(`${LOG_PREFIXES.HOTPLUG} 模块自动检测已停止`);
      }
    }
  }

  /**
   * 手动检测模块
   */
  detectModules(): DetectionResult {
    const result: DetectionResult = {
      detected: [],
      added: [],
      removed: [],
      unchanged: []
    };

    // 从全局获取所有声明的模块
    const declaredModules = this.getDeclaredModules();
    
    // 检测新模块
    for (const [name, declaration] of declaredModules) {
      result.detected.push(name);
      
      if (!this.registeredModules.has(name)) {
        // 新模块
        result.added.push(name);
        
        if (this.detectionConfig.autoRegister) {
          this.registerModule(name, declaration);
        }
      } else {
        // 检查模块是否更新
        const existing = this.registeredModules.get(name)!;
        if (existing.version !== declaration.version) {
          // 版本更新，重新注册
          this.unregisterModule(name);
          this.registerModule(name, declaration);
          result.added.push(name);
        } else {
          result.unchanged.push(name);
        }
      }
    }
    
    // 检测已移除的模块
    for (const [name] of this.registeredModules) {
      if (!declaredModules.has(name)) {
        result.removed.push(name);
        
        if (this.detectionConfig.autoUnregister) {
          this.unregisterModule(name);
        }
      }
    }

    // 触发事件
    if (result.added.length > 0 || result.removed.length > 0) {
      this.store.emit('hotplug:change', result);
    }

    return result;
  }

  /**
   * 手动注册模块
   */
  registerModule(name: string, declaration: ModuleDeclaration): void {
    try {
      // 注册到 ModuleManager
      this.moduleManager.registerModule({
        name,
        version: declaration.version,
        dependencies: declaration.dependencies,
        lazy: declaration.lazy
      });

      // 注册模块内的所有插件
      if (declaration.plugins) {
        for (const plugin of declaration.plugins) {
          this.store.registerPlugin(
            plugin.section || 'default',
            plugin.config
          );
        }
      }

      // 记录注册信息
      this.registeredModules.set(name, {
        name,
        version: declaration.version,
        registeredAt: Date.now()
      });

      if (!this.detectionConfig.silent) {
        console.log(`${LOG_PREFIXES.HOTPLUG} 模块已注册: ${name}@${declaration.version}`);
      }

      this.store.emit('hotplug:register', { name, version: declaration.version });
    } catch (error) {
      console.error(`${LOG_PREFIXES.HOTPLUG} 注册模块失败: ${name}`, error);
      this.store.emit('hotplug:error', { name, error });
    }
  }

  /**
   * 手动注销模块
   */
  unregisterModule(name: string): void {
    const registration = this.registeredModules.get(name);
    if (!registration) return;

    try {
      // 获取模块声明信息（从全局或缓存）
      const globalModules = (window as any).__PLUGIN_MODULES__ || {};
      const declaration: ModuleDeclaration | undefined = globalModules[name];
      
      // 注销模块内的插件
      if (declaration?.plugins) {
        for (const plugin of declaration.plugins) {
          const pluginName = plugin.config.name;
            
          if (pluginName) {
            // 从所有 section 中移除
            const sections = this.store.getSections ? this.store.getSections() : [];
            for (const section of sections) {
              // 使用事件通知方式移除插件
              this.store.emit('plugin:unregister', { section, name: pluginName });
            }
          }
        }
      }

      this.registeredModules.delete(name);

      if (!this.detectionConfig.silent) {
        console.log(`${LOG_PREFIXES.HOTPLUG} 模块已注销: ${name}`);
      }

      this.store.emit('hotplug:unregister', { name });
    } catch (error) {
      console.error(`${LOG_PREFIXES.HOTPLUG} 注销模块失败: ${name}`, error);
    }
  }

  /**
   * 获取已注册模块列表
   */
  getRegisteredModules(): string[] {
    return Array.from(this.registeredModules.keys());
  }

  /**
   * 检查模块是否已注册
   */
  isRegistered(name: string): boolean {
    return this.registeredModules.has(name);
  }

  /**
   * 从全局获取声明的模块
   * 子模块通过 window[PATHS.GLOBAL_MODULES_KEY] 声明
   */
  private getDeclaredModules(): Map<string, ModuleDeclaration> {
    const modules = new Map<string, ModuleDeclaration>();
    
    // 方式1：从全局变量获取（UMD 构建）
    const globalModules = (window as any)[PATHS.GLOBAL_MODULES_KEY];
    if (globalModules) {
      for (const [name, declaration] of Object.entries(globalModules)) {
        modules.set(name, declaration as ModuleDeclaration);
      }
    }

    // 方式2：从自定义事件获取（动态加载）
    // 子模块加载完成后会触发事件
    
    return modules;
  }

  /**
   * 销毁管理器
   */
  destroy(): void {
    this.stopDetection();
    this.registeredModules.clear();
  }
}

// ==================== 类型定义 ====================

interface DetectionConfig {
  interval?: number;
  autoRegister?: boolean;
  autoUnregister?: boolean;
  silent?: boolean;
}

interface DetectionResult {
  detected: string[];
  added: string[];
  removed: string[];
  unchanged: string[];
}

interface ModuleDeclaration {
  version: string;
  dependencies?: string[];
  lazy?: boolean;
  plugins?: Array<{
    section: string;
    config: PluginOption;
  }>;
}

interface ModuleRegistration {
  name: string;
  version: string;
  registeredAt: number;
}

export type {
  DetectionConfig,
  DetectionResult,
  ModuleDeclaration,
  ModuleRegistration
};
