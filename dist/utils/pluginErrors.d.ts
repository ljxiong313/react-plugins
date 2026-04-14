/**
 * 插件基础错误类
 */
export declare class PluginError extends Error {
    constructor(message: string);
}
/**
 * 插件依赖错误 - 当依赖的插件不存在时抛出
 */
export declare class PluginDependencyError extends PluginError {
    section: string;
    pluginName: string;
    missingDependencies: string[];
    constructor(section: string, pluginName: string, missingDependencies: string[]);
}
/**
 * 插件版本错误 - 当依赖的插件版本不兼容时抛出
 */
export declare class PluginVersionError extends PluginError {
    section: string;
    pluginName: string;
    dependencyName: string;
    requiredVersion: string;
    actualVersion: string;
    constructor(section: string, pluginName: string, dependencyName: string, requiredVersion: string, actualVersion: string);
}
/**
 * 插件循环依赖错误 - 当检测到循环依赖时抛出
 */
export declare class PluginCircularDependencyError extends PluginError {
    section: string;
    pluginName: string;
    dependencyChain: string[];
    constructor(section: string, pluginName: string, dependencyChain: string[]);
}
/**
 * 插件未找到错误
 */
export declare class PluginNotFoundError extends PluginError {
    section: string;
    pluginName: string;
    constructor(section: string, pluginName: string);
}
declare const _default: {
    PluginError: typeof PluginError;
    PluginDependencyError: typeof PluginDependencyError;
    PluginVersionError: typeof PluginVersionError;
    PluginCircularDependencyError: typeof PluginCircularDependencyError;
    PluginNotFoundError: typeof PluginNotFoundError;
};
export default _default;
