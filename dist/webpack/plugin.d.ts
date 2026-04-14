import { Compiler } from 'webpack';
export interface ReactPluginsWebpackPluginOptions {
    /**
     * 是否启用循环依赖检测
     * @default true
     */
    detectCircularDependency?: boolean;
    /**
     * 循环依赖检测的阈值
     * 超过此数量的循环依赖将报错
     * @default 0
     */
    circularDependencyThreshold?: number;
    /**
     * 是否忽略 node_modules 中的循环依赖
     * @default true
     */
    ignoreNodeModules?: boolean;
    /**
     * 自定义忽略模式
     */
    exclude?: RegExp | RegExp[];
    /**
     * 是否生成报告文件
     * @default true
     */
    generateReport?: boolean;
    /**
     * 报告文件输出路径
     * @default 'plugin-dependency-report.json'
     */
    reportOutputPath?: string;
    /**
     * 是否在控制台输出警告
     * @default true
     */
    consoleOutput?: boolean;
    /**
     * 检测模式：'error' | 'warn' | 'silent'
     * @default 'warn'
     */
    failOnError?: 'error' | 'warn' | 'silent';
    /**
     * 是否生成可视化图表
     * @default false
     */
    generateVisualization?: boolean;
    /**
     * 可视化输出目录
     * @default 'plugin-dependency-graphs'
     */
    visualizationOutputDir?: string;
}
/**
 * Webpack 插件 - 用于构建时检测插件循环依赖
 */
export declare class ReactPluginsWebpackPlugin {
    private options;
    private detectedCycles;
    constructor(options?: ReactPluginsWebpackPluginOptions);
    apply(compiler: Compiler): void;
    /**
     * 检测循环依赖
     */
    private detectCircularDependencies;
    /**
     * 输出结果
     */
    private outputResults;
    /**
     * 生成报告文件
     */
    private generateReport;
    /**
     * 生成可视化图表
     */
    private generateVisualization;
    /**
     * 在控制台输出结果
     */
    private logResults;
    /**
     * 检查是否应该排除该文件
     */
    private shouldExclude;
}
/**
 * 简化的 Webpack 插件（用于旧版本 webpack）
 */
export declare class ReactPluginsWebpackPluginLegacy {
    constructor(_options?: ReactPluginsWebpackPluginOptions);
    apply(compiler: any): void;
}
export default ReactPluginsWebpackPlugin;
