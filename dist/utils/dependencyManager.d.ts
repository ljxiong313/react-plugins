/**
 * @fileoverview 依赖管理工具
 * @description 版本验证、依赖检查、循环依赖检测、加载顺序解析
 * @module utils/dependencyManager
 * @author react-plugins
 * @version 0.3.1
 */
import { PluginOption } from '../types';
/**
 * 语义化版本比较
 * 支持: ^1.0.0, ~1.0.0, >=1.0.0, 1.0.0, 1.x, * 等格式
 */
export declare function validateVersion(required: string, actual: string): boolean;
/**
 * 获取缺失的依赖
 */
export declare function getMissingDependencies(plugin: PluginOption, allPlugins: PluginOption[]): {
    required: string[];
    optional: string[];
};
/**
 * 检查依赖是否满足
 */
export declare function checkDependencies(plugin: PluginOption, allPlugins: PluginOption[], checkVersions?: boolean): {
    satisfied: boolean;
    missing: string[];
    versionMismatches: Array<{
        dep: string;
        required: string;
        actual: string;
    }>;
};
/**
 * 检测循环依赖
 */
export declare function detectCircularDependency(plugin: PluginOption, allPlugins: PluginOption[], visited?: Set<string>, path?: string[]): string[] | null;
/**
 * 拓扑排序 - 根据依赖关系确定加载顺序
 * 返回按依赖顺序排列的插件数组（被依赖的排在前面）
 */
export declare function resolveLoadOrder(plugins: PluginOption[]): PluginOption[];
declare const _default: {
    validateVersion: typeof validateVersion;
    getMissingDependencies: typeof getMissingDependencies;
    checkDependencies: typeof checkDependencies;
    detectCircularDependency: typeof detectCircularDependency;
    resolveLoadOrder: typeof resolveLoadOrder;
};
export default _default;
