/**
 * @fileoverview 远程插件加载器
 * @description 支持从 HTTP 端点动态加载插件，适用于 Nginx 部署场景
 * @module core/RemotePluginLoader
 * @author react-plugins
 * @version 0.3.1
 */

import { PluginStore } from '../utils/store';
import { ModuleManager } from './ModuleManager';
import { HotPlugManager } from './HotPlugManager';
import {
  REMOTE_LOADER_DEFAULTS,
  API_ENDPOINTS,
  PATHS,
  ERROR_MESSAGES,
  LOG_PREFIXES
} from '../utils/const';

/**
 * 远程插件加载器
 * 支持从 HTTP 端点动态加载插件
 */
export class RemotePluginLoader {
  private _store: PluginStore;
  private _moduleManager: ModuleManager;
  private hotPlugManager: HotPlugManager;
  
  // 已加载的脚本
  private loadedScripts: Map<string, HTMLScriptElement> = new Map();
  
  // 插件配置
  private config: RemoteLoaderConfig;

  constructor(
    store: PluginStore,
    moduleManager: ModuleManager,
    config: RemoteLoaderConfig = {}
  ) {
    this._store = store;
    this._moduleManager = moduleManager;
    this.hotPlugManager = new HotPlugManager(store, moduleManager, {
      interval: config.checkInterval || 5000,
      autoRegister: true,
      autoUnregister: true
    });
    
    this.config = {
      pluginsEndpoint: REMOTE_LOADER_DEFAULTS.PLUGINS_ENDPOINT,
      pluginsBasePath: REMOTE_LOADER_DEFAULTS.PLUGINS_BASE_PATH,
      enableAutoLoad: REMOTE_LOADER_DEFAULTS.ENABLE_AUTO_LOAD,
      enableCache: REMOTE_LOADER_DEFAULTS.ENABLE_CACHE,
      ...config
    };
  }

  /**
   * 启动远程插件加载
   */
  async start(): Promise<void> {
    console.log(`${LOG_PREFIXES.REMOTE_PLUGIN} 启动远程插件加载...`);
    
    // 首次加载所有插件
    await this.loadAllPlugins();
    
    // 启动热插拔检测
    if (this.config.enableAutoLoad) {
      this.startPolling();
    }
  }

  /**
   * 从服务端获取插件列表
   */
  async fetchPluginList(): Promise<RemotePluginInfo[]> {
    try {
      const response = await fetch(this.config.pluginsEndpoint!);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`${LOG_PREFIXES.REMOTE_PLUGIN} 获取插件列表失败:`, error);
      // 降级：从本地 plugins 目录扫描
      return this.scanLocalPlugins();
    }
  }

  /**
   * 扫描本地插件目录（降级方案）
   */
  private async scanLocalPlugins(): Promise<RemotePluginInfo[]> {
    // 通过请求 plugins/manifest.json 或目录索引
    try {
      const response = await fetch(`${this.config.pluginsBasePath}${REMOTE_LOADER_DEFAULTS.MANIFEST_PATH}`);
      if (response.ok) {
        const manifest = await response.json();
        return manifest.plugins || [];
      }
    } catch {
      // 忽略错误
    }
    return [];
  }

  /**
   * 加载所有插件
   */
  async loadAllPlugins(): Promise<void> {
    const plugins = await this.fetchPluginList();
    
    for (const plugin of plugins) {
      if (!this.loadedScripts.has(plugin.name)) {
        await this.loadPlugin(plugin);
      }
    }
  }

  /**
   * 加载单个插件
   */
  async loadPlugin(info: RemotePluginInfo): Promise<boolean> {
    const { name, file, version } = info;
    
    // 检查是否已加载
    if (this.loadedScripts.has(name)) {
      const existing = this.loadedScripts.get(name)!;
      const existingVersion = existing.dataset.version;
      
      // 版本相同，跳过
      if (existingVersion === version) {
        return true;
      }
      
      // 版本不同，先卸载旧版本
      console.log(`${LOG_PREFIXES.REMOTE_PLUGIN} 更新插件: ${name} ${existingVersion} -> ${version}`);
      await this.unloadPlugin(name);
    }

    try {
      console.log(`${LOG_PREFIXES.REMOTE_PLUGIN} 加载插件: ${name}@${version}`);
      
      // 创建 script 标签加载
      const script = await this.injectScript(name, file, version);
      this.loadedScripts.set(name, script);
      
      // 等待插件自注册
      await this.waitForPluginRegistration(name, REMOTE_LOADER_DEFAULTS.REGISTRATION_TIMEOUT);
      
      console.log(`${LOG_PREFIXES.REMOTE_PLUGIN} 插件加载成功: ${name}`);
      return true;
    } catch (error) {
      console.error(`${LOG_PREFIXES.REMOTE_PLUGIN} 插件加载失败: ${name}`, error);
      return false;
    }
  }

  /**
   * 卸载插件
   */
  async unloadPlugin(name: string): Promise<void> {
    const script = this.loadedScripts.get(name);
    if (!script) return;

    console.log(`${LOG_PREFIXES.REMOTE_PLUGIN} 卸载插件: ${name}`);
    
    // 从页面移除 script
    script.remove();
    this.loadedScripts.delete(name);
    
    // 从全局声明中移除
    const globalModules = (window as any)[PATHS.GLOBAL_MODULES_KEY];
    if (globalModules && globalModules[name]) {
      delete globalModules[name];
    }
    
    // 触发重新检测
    this.hotPlugManager.detectModules();
  }

  /**
   * 注入脚本
   */
  private injectScript(
    name: string, 
    file: string, 
    version: string
  ): Promise<HTMLScriptElement> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${this.config.pluginsBasePath}${file}?v=${version}`;
      script.async = true;
      script.dataset.name = name;
      script.dataset.version = version;
      
      script.onload = () => resolve(script);
      script.onerror = () => reject(new Error(`加载失败: ${file}`));
      
      document.head.appendChild(script);
    });
  }

  /**
   * 等待插件自注册
   */
  private waitForPluginRegistration(name: string, timeout: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const checkInterval = REMOTE_LOADER_DEFAULTS.REGISTRATION_CHECK_INTERVAL;
      const maxAttempts = timeout / checkInterval;
      let attempts = 0;

      const check = () => {
        const globalModules = (window as any)[PATHS.GLOBAL_MODULES_KEY];
        if (globalModules && globalModules[name]) {
          resolve();
          return;
        }

        attempts++;
        if (attempts >= maxAttempts) {
          reject(new Error(ERROR_MESSAGES.PLUGIN_REGISTRATION_TIMEOUT(name, timeout)));
          return;
        }

        setTimeout(check, checkInterval);
      };

      check();
    });
  }

  /**
   * 启动轮询检测
   */
  private startPolling(): void {
    // 使用 HotPlugManager 的检测机制
    this.hotPlugManager.startDetection();
    
    // 额外轮询服务端插件列表
    setInterval(async () => {
      const remotePlugins = await this.fetchPluginList();
      
      // 检测新增插件
      for (const plugin of remotePlugins) {
        if (!this.loadedScripts.has(plugin.name)) {
          await this.loadPlugin(plugin);
        }
      }
      
      // 检测移除的插件
      const remoteNames = new Set(remotePlugins.map(p => p.name));
      for (const [name] of this.loadedScripts) {
        if (!remoteNames.has(name)) {
          await this.unloadPlugin(name);
        }
      }
    }, this.config.checkInterval || REMOTE_LOADER_DEFAULTS.POLLING_INTERVAL);
  }

  /**
   * 手动上传并加载插件（管理后台使用）
   */
  async uploadAndLoad(file: File): Promise<boolean> {
    const formData = new FormData();
    formData.append('plugin', file);

    try {
      const response = await fetch(API_ENDPOINTS.UPLOAD_PLUGIN, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('上传失败');
      }

      const info: RemotePluginInfo = await response.json();
      
      // 立即加载
      return await this.loadPlugin(info);
    } catch (error) {
      console.error(`${LOG_PREFIXES.REMOTE_PLUGIN} 上传插件失败:`, error);
      return false;
    }
  }

  /**
   * 获取已加载插件列表
   */
  getLoadedPlugins(): Array<{ name: string; version: string }> {
    return Array.from(this.loadedScripts.entries()).map(([name, script]) => ({
      name,
      version: script.dataset.version || 'unknown'
    }));
  }

  /**
   * 获取 Store 实例
   */
  getStore(): PluginStore {
    return this._store;
  }

  /**
   * 获取 ModuleManager 实例
   */
  getModuleManager(): ModuleManager {
    return this._moduleManager;
  }

  /**
   * 销毁加载器
   */
  destroy(): void {
    this.hotPlugManager.destroy();
    
    // 卸载所有插件
    for (const [name] of this.loadedScripts) {
      this.unloadPlugin(name);
    }
  }
}

// ==================== 类型定义 ====================

interface RemoteLoaderConfig {
  pluginsEndpoint?: string;      // 插件列表 API
  pluginsBasePath?: string;      // 插件文件基础路径
  checkInterval?: number;        // 检测间隔
  enableAutoLoad?: boolean;      // 自动加载
  enableCache?: boolean;         // 启用缓存
}

interface RemotePluginInfo {
  name: string;                  // 插件名称
  file: string;                  // 文件名
  version: string;               // 版本
  description?: string;          // 描述
  dependencies?: string[];       // 依赖
}

export type { RemoteLoaderConfig, RemotePluginInfo };
