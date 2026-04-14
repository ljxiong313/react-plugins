/**
 * @fileoverview 远程插件加载器
 * @description 支持从 HTTP 端点动态加载插件，适用于 Nginx 部署场景
 * @module core/RemotePluginLoader
 * @author react-plugins
 * @version 0.3.1
 */
import { PluginStore } from '../utils/store';
import { ModuleManager } from './ModuleManager';
/**
 * 远程插件加载器
 * 支持从 HTTP 端点动态加载插件
 */
export declare class RemotePluginLoader {
    private _store;
    private _moduleManager;
    private hotPlugManager;
    private loadedScripts;
    private config;
    constructor(store: PluginStore, moduleManager: ModuleManager, config?: RemoteLoaderConfig);
    /**
     * 启动远程插件加载
     */
    start(): Promise<void>;
    /**
     * 从服务端获取插件列表
     */
    fetchPluginList(): Promise<RemotePluginInfo[]>;
    /**
     * 扫描本地插件目录（降级方案）
     */
    private scanLocalPlugins;
    /**
     * 加载所有插件
     */
    loadAllPlugins(): Promise<void>;
    /**
     * 加载单个插件
     */
    loadPlugin(info: RemotePluginInfo): Promise<boolean>;
    /**
     * 卸载插件
     */
    unloadPlugin(name: string): Promise<void>;
    /**
     * 注入脚本
     */
    private injectScript;
    /**
     * 等待插件自注册
     */
    private waitForPluginRegistration;
    /**
     * 启动轮询检测
     */
    private startPolling;
    /**
     * 手动上传并加载插件（管理后台使用）
     */
    uploadAndLoad(file: File): Promise<boolean>;
    /**
     * 获取已加载插件列表
     */
    getLoadedPlugins(): Array<{
        name: string;
        version: string;
    }>;
    /**
     * 获取 Store 实例
     */
    getStore(): PluginStore;
    /**
     * 获取 ModuleManager 实例
     */
    getModuleManager(): ModuleManager;
    /**
     * 销毁加载器
     */
    destroy(): void;
}
interface RemoteLoaderConfig {
    pluginsEndpoint?: string;
    pluginsBasePath?: string;
    checkInterval?: number;
    enableAutoLoad?: boolean;
    enableCache?: boolean;
}
interface RemotePluginInfo {
    name: string;
    file: string;
    version: string;
    description?: string;
    dependencies?: string[];
}
export type { RemoteLoaderConfig, RemotePluginInfo };
