/**
 * @fileoverview 依赖解析器
 * @description 增量依赖解析，支持 O(1) 添加和缓存查询，优化超大型项目性能
 * @module core/DependencyResolver
 * @author react-plugins
 * @version 0.3.1
 */
import { DependencyCheckResult, CircularDependencyReport, IDependencyResolver } from '../types/strict';
import { PluginOption } from '../types';
/**
 * 增量依赖解析器
 * 使用图结构维护依赖关系，支持增量更新和缓存
 */
export declare class DependencyResolver implements IDependencyResolver {
    private graph;
    private cache;
    private plugins;
    private readonly CACHE_TTL;
    /**
     * 添加插件到依赖图
     * 时间复杂度：O(1) - 增量添加
     */
    addPlugin(plugin: PluginOption): void;
    /**
     * 移除插件
     * 时间复杂度：O(k) - k为依赖此插件的插件数量
     */
    removePlugin(name: string): void;
    /**
     * 检查插件依赖
     * 时间复杂度：O(d) - d为依赖数量，使用缓存时为O(1)
     */
    checkDependencies(name: string): DependencyCheckResult;
    /**
     * 检测所有循环依赖
     * 使用 DFS 算法，时间复杂度：O(V + E)
     */
    detectCircularDependency(): CircularDependencyReport;
    /**
     * 获取插件加载顺序（拓扑排序）
     * 时间复杂度：O(V + E)
     */
    getLoadOrder(): string[];
    /**
     * 获取可以并行加载的插件组
     */
    getParallelLoadGroups(): string[][];
    /**
     * 清空缓存
     */
    clearCache(): void;
    /**
     * 清空所有数据
     */
    clear(): void;
    /**
     * 获取依赖图信息（用于调试）
     */
    getGraphInfo(): {
        nodeCount: number;
        edgeCount: number;
        averageInDegree: number;
        averageOutDegree: number;
    };
    /**
     * 使相关缓存失效
     */
    private invalidateRelatedCache;
}
export default DependencyResolver;
