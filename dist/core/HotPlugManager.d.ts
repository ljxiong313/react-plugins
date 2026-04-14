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
/**
 * 插件热插拔管理器
 * 支持动态检测、加载、卸载子模块插件
 */
export declare class HotPlugManager {
    private store;
    private moduleManager;
    private registeredModules;
    private detectionConfig;
    private detectionTimer;
    constructor(store: PluginStore, moduleManager: ModuleManager, config?: DetectionConfig);
    /**
     * 启动自动检测
     */
    startDetection(): void;
    /**
     * 停止自动检测
     */
    stopDetection(): void;
    /**
     * 手动检测模块
     */
    detectModules(): DetectionResult;
    /**
     * 手动注册模块
     */
    registerModule(name: string, declaration: ModuleDeclaration): void;
    /**
     * 手动注销模块
     */
    unregisterModule(name: string): void;
    /**
     * 获取已注册模块列表
     */
    getRegisteredModules(): string[];
    /**
     * 检查模块是否已注册
     */
    isRegistered(name: string): boolean;
    /**
     * 从全局获取声明的模块
     * 子模块通过 window[PATHS.GLOBAL_MODULES_KEY] 声明
     */
    private getDeclaredModules;
    /**
     * 销毁管理器
     */
    destroy(): void;
}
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
export type { DetectionConfig, DetectionResult, ModuleDeclaration, ModuleRegistration };
