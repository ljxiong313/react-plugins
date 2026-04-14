/**
 * @fileoverview 模块管理器
 * @description 管理多个业务模块的注册、依赖解析和生命周期，支持拓扑排序
 * @module core/ModuleManager
 * @author react-plugins
 * @version 0.3.1
 */
import { ModuleConfig, DependencyCheckResult, DependencyGraph, IModuleManager } from '../types/strict';
/**
 * 模块管理器
 * 管理多个业务模块的注册、依赖解析和生命周期
 */
export declare class ModuleManager implements IModuleManager {
    private modules;
    private dependencyGraph;
    private loadOrder;
    private cache;
    /**
     * 注册模块
     */
    registerModule(config: ModuleConfig): void;
    /**
     * 获取模块配置
     */
    getModule(name: string): ModuleConfig | undefined;
    /**
     * 获取所有模块
     */
    getAllModules(): ModuleConfig[];
    /**
     * 获取模块加载顺序（拓扑排序）
     */
    resolveModuleOrder(): string[];
    /**
     * 检查模块依赖
     */
    checkModuleDependencies(moduleName: string): DependencyCheckResult;
    /**
     * 检查所有模块的依赖
     */
    checkAllDependencies(): Map<string, DependencyCheckResult>;
    /**
     * 获取模块依赖图
     */
    getDependencyGraph(): DependencyGraph;
    /**
     * 检测循环依赖
     */
    detectCircularDependencies(): string[][];
    /**
     * 卸载模块
     */
    unregisterModule(name: string): void;
    /**
     * 获取依赖指定模块的所有模块
     */
    getModuleDependents(name: string): string[];
    /**
     * 清空所有模块
     */
    clear(): void;
    /**
     * 添加模块到依赖图
     */
    private addToDependencyGraph;
    /**
     * 从依赖图中移除模块
     */
    private removeFromDependencyGraph;
    /**
     * 使缓存失效
     */
    private invalidateCache;
}
export default ModuleManager;
