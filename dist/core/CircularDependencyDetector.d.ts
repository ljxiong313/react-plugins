/**
 * @fileoverview 循环依赖检测器
 * @description 运行时检测循环依赖，生成 Mermaid/DOT 可视化报告
 * @module core/CircularDependencyDetector
 * @author react-plugins
 * @version 0.3.1
 */
import { CircularDependencyReport } from '../types/strict';
import { PluginOption } from '../types';
/**
 * 循环依赖检测器
 * 支持运行时检测和构建时静态分析
 */
export declare class CircularDependencyDetector {
    private dependencyGraph;
    private plugins;
    constructor(plugins?: Map<string, PluginOption>);
    /**
     * 添加插件到检测器
     */
    addPlugin(plugin: PluginOption): void;
    /**
     * 移除插件
     */
    removePlugin(name: string): void;
    /**
     * 运行时检测循环依赖
     * 使用 Tarjan 算法查找强连通分量
     */
    detectAtRuntime(): CircularDependencyReport;
    /**
     * 批量检测（用于初始化时）
     */
    detectAll(): CircularDependencyReport;
    /**
     * 检测特定插件的循环依赖
     */
    detectForPlugin(pluginName: string): string[][];
    /**
     * 生成可视化报告
     */
    generateReport(): {
        cycles: string[][];
        graph: {
            nodes: Array<{
                id: string;
                label: string;
                inCycle: boolean;
            }>;
            edges: Array<{
                from: string;
                to: string;
                inCycle: boolean;
            }>;
        };
        summary: {
            totalPlugins: number;
            pluginsInCycle: number;
            cycleCount: number;
            longestCycle: number;
        };
    };
    /**
     * 生成 Mermaid 图表代码
     */
    generateMermaidDiagram(): string;
    /**
     * 生成 DOT 格式（用于 Graphviz）
     */
    generateDotGraph(): string;
    /**
     * 建议打破循环的方案
     */
    suggestBreakPoints(): Array<{
        cycle: string[];
        suggestions: Array<{
            action: 'remove' | 'refactor' | 'extract';
            edge: [string, string];
            description: string;
        }>;
    }>;
    /**
     * 静态分析文件（用于构建时检测）
     * 注意：此方法需要在 Node.js 环境中运行
     */
    static analyzeBuild(files: string[], options?: {
        parser?: (file: string) => Promise<{
            imports: string[];
            exports: string[];
        }>;
    }): Promise<CircularDependencyReport>;
    /**
     * 默认文件解析器（简单实现）
     */
    private static defaultParser;
    private buildGraph;
    private addToGraph;
    private removeFromGraph;
    private createReport;
}
export default CircularDependencyDetector;
