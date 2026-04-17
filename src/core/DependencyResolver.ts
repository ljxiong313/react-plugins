/**
 * @fileoverview 依赖解析器
 * @description 增量依赖解析，支持 O(1) 添加和缓存查询，优化超大型项目性能
 * @module core/DependencyResolver
 * @author react-plugins
 * @version 0.3.1
 */

import {
  DependencyGraph,
  DependencyNode,
  DependencyCheckResult,
  CircularDependencyReport,
  IDependencyResolver
} from '../types/strict';
import { PluginOption } from '../types';
import { validateVersion } from '../utils/dependencyManager';
import { CACHE_DEFAULTS } from '../utils/const';

/**
 * 增量依赖解析器
 * 使用图结构维护依赖关系，支持增量更新和缓存
 */
export class DependencyResolver implements IDependencyResolver {
  private graph: DependencyGraph = {
    nodes: new Map(),
    edges: []
  };
  
  // 缓存依赖检查结果
  private cache: Map<string, DependencyCheckResult> = new Map();
  
  // 插件配置映射
  private plugins: Map<string, PluginOption> = new Map();
  
  // 缓存有效期（毫秒）
  private readonly CACHE_TTL = CACHE_DEFAULTS.DEPENDENCY_CACHE_TTL;

  /**
   * 添加插件到依赖图
   * 时间复杂度：O(1) - 增量添加
   */
  addPlugin(plugin: PluginOption): void {
    const name = plugin.name || '';
    
    // 如果已存在，先移除旧的
    if (this.plugins.has(name)) {
      this.removePlugin(name);
    }

    // 存储插件配置
    this.plugins.set(name, plugin);

    // 创建依赖节点
    const allDeps = [
      ...(plugin.dependencies || []),
      ...(plugin.optionalDependencies || [])
    ];

    const node: DependencyNode = {
      name,
      inDegree: 0,
      outDegree: allDeps.length,
      dependencies: allDeps.map(dep => dep.split('@')[0]),
      dependents: []
    };

    this.graph.nodes.set(name, node);

    // 添加边并更新入度
    for (const dep of allDeps) {
      const depName = dep.split('@')[0];
      this.graph.edges.push([name, depName]);
      
      // 如果被依赖的节点已存在，更新其入度和dependents
      const depNode = this.graph.nodes.get(depName);
      if (depNode) {
        depNode.inDegree++;
        depNode.dependents.push(name);
      }
    }

    // 使相关缓存失效
    this.invalidateRelatedCache(name);
  }

  /**
   * 移除插件
   * 时间复杂度：O(k) - k为依赖此插件的插件数量
   */
  removePlugin(name: string): void {
    const node = this.graph.nodes.get(name);
    if (!node) {
      return;
    }

    // 移除相关边
    this.graph.edges = this.graph.edges.filter(
      ([from, to]) => from !== name && to !== name
    );

    // 更新依赖此插件的节点
    for (const dependent of node.dependents) {
      const depNode = this.graph.nodes.get(dependent);
      if (depNode) {
        depNode.inDegree = Math.max(0, depNode.inDegree - 1);
        depNode.dependencies = depNode.dependencies.filter(d => d !== name);
        depNode.outDegree = depNode.dependencies.length;
      }
    }

    // 更新此插件依赖的节点
    for (const dep of node.dependencies) {
      const depNode = this.graph.nodes.get(dep);
      if (depNode) {
        depNode.dependents = depNode.dependents.filter(d => d !== name);
      }
    }

    // 移除节点
    this.graph.nodes.delete(name);
    this.plugins.delete(name);
    
    // 使缓存失效
    this.invalidateRelatedCache(name);
  }

  /**
   * 检查插件依赖
   * 时间复杂度：O(d) - d为依赖数量，使用缓存时为O(1)
   */
  checkDependencies(name: string): DependencyCheckResult {
    // 检查缓存
    const cached = this.cache.get(name);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached;
    }

    const plugin = this.plugins.get(name);
    if (!plugin) {
      return {
        satisfied: false,
        missing: ['plugin-not-found'],
        versionMismatches: [],
        optionalMissing: [],
        timestamp: Date.now()
      };
    }

    const missing: string[] = [];
    const versionMismatches: Array<{ name: string; required: string; actual: string }> = [];
    const optionalMissing: string[] = [];

    // 检查必需依赖
    if (plugin.dependencies) {
      for (const dep of plugin.dependencies) {
        const depParts = dep.split('@');
        const depName = depParts[0];
        const versionReq = depParts[1] || '*';

        const depPlugin = this.plugins.get(depName);
        if (!depPlugin) {
          missing.push(dep);
          continue;
        }

        // 版本检查
        if (versionReq !== '*' && depPlugin.version) {
          if (!validateVersion(versionReq, depPlugin.version)) {
            versionMismatches.push({
              name: depName,
              required: versionReq,
              actual: depPlugin.version
            });
          }
        }
      }
    }

    // 检查可选依赖
    if (plugin.optionalDependencies) {
      for (const dep of plugin.optionalDependencies) {
        const depName = dep.split('@')[0];
        if (!this.plugins.has(depName)) {
          optionalMissing.push(dep);
        }
      }
    }

    const result: DependencyCheckResult = {
      satisfied: missing.length === 0 && versionMismatches.length === 0,
      missing,
      versionMismatches,
      optionalMissing,
      timestamp: Date.now(),
      ttl: this.CACHE_TTL
    };

    this.cache.set(name, result);
    return result;
  }

  /**
   * 检测所有循环依赖
   * 使用 DFS 算法，时间复杂度：O(V + E)
   */
  detectCircularDependency(): CircularDependencyReport {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const affectedPlugins = new Set<string>();

    const dfs = (node: string, path: string[]): void => {
      if (recursionStack.has(node)) {
        const cycleStart = path.indexOf(node);
        const cycle = path.slice(cycleStart).concat(node);
        cycles.push(cycle);
        cycle.forEach(p => affectedPlugins.add(p));
        return;
      }

      if (visited.has(node)) {
        return;
      }

      visited.add(node);
      recursionStack.add(node);
      path.push(node);

      const nodeData = this.graph.nodes.get(node);
      if (nodeData) {
        for (const dep of nodeData.dependencies) {
          dfs(dep, [...path]);
        }
      }

      path.pop();
      recursionStack.delete(node);
    };

    for (const name of this.graph.nodes.keys()) {
      if (!visited.has(name)) {
        dfs(name, []);
      }
    }

    // 确定严重程度
    let severity: 'warning' | 'error' | 'critical' = 'warning';
    if (cycles.length > 5) {
      severity = 'critical';
    } else if (cycles.length > 2) {
      severity = 'error';
    }

    return {
      hasCircular: cycles.length > 0,
      cycles,
      affectedPlugins: affectedPlugins.size,
      detectedAt: new Date(),
      severity
    };
  }

  /**
   * 获取插件加载顺序（拓扑排序）
   * 时间复杂度：O(V + E)
   */
  getLoadOrder(): string[] {
    const inDegree = new Map<string, number>();
    const queue: string[] = [];
    const result: string[] = [];

    // 初始化入度
    for (const [name, node] of this.graph.nodes) {
      inDegree.set(name, node.inDegree);
      if (node.inDegree === 0) {
        queue.push(name);
      }
    }

    // Kahn算法
    while (queue.length > 0) {
      const current = queue.shift()!;
      result.push(current);

      const node = this.graph.nodes.get(current);
      if (node) {
        for (const dependent of node.dependents) {
          const newDegree = (inDegree.get(dependent) || 0) - 1;
          inDegree.set(dependent, newDegree);
          if (newDegree === 0) {
            queue.push(dependent);
          }
        }
      }
    }

    // 如果有节点未被处理，说明有循环依赖
    if (result.length !== this.graph.nodes.size) {
      // 添加剩余的节点（按名称排序以确保确定性）
      const remaining = Array.from(this.graph.nodes.keys())
        .filter(name => !result.includes(name))
        .sort();
      result.push(...remaining);
    }

    return result;
  }

  /**
   * 获取可以并行加载的插件组
   */
  getParallelLoadGroups(): string[][] {
    const groups: string[][] = [];
    const loaded = new Set<string>();
    const inDegree = new Map<string, number>();

    // 初始化入度
    for (const [name, node] of this.graph.nodes) {
      inDegree.set(name, node.inDegree);
    }

    while (loaded.size < this.graph.nodes.size) {
      const group: string[] = [];

      for (const [name, degree] of inDegree) {
        if (degree === 0 && !loaded.has(name)) {
          group.push(name);
        }
      }

      if (group.length === 0) {
        // 有循环依赖，处理剩余节点
        break;
      }

      groups.push(group);

      // 更新入度
      for (const name of group) {
        loaded.add(name);
        const node = this.graph.nodes.get(name);
        if (node) {
          for (const dependent of node.dependents) {
            const newDegree = (inDegree.get(dependent) || 0) - 1;
            inDegree.set(dependent, newDegree);
          }
        }
      }
    }

    return groups;
  }

  /**
   * 清空缓存
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * 清空所有数据
   */
  clear(): void {
    this.graph = { nodes: new Map(), edges: [] };
    this.cache.clear();
    this.plugins.clear();
  }

  /**
   * 获取依赖图信息（用于调试）
   */
  getGraphInfo(): {
    nodeCount: number;
    edgeCount: number;
    averageInDegree: number;
    averageOutDegree: number;
  } {
    let totalInDegree = 0;
    let totalOutDegree = 0;

    for (const node of this.graph.nodes.values()) {
      totalInDegree += node.inDegree;
      totalOutDegree += node.outDegree;
    }

    const nodeCount = this.graph.nodes.size;

    return {
      nodeCount,
      edgeCount: this.graph.edges.length,
      averageInDegree: nodeCount > 0 ? totalInDegree / nodeCount : 0,
      averageOutDegree: nodeCount > 0 ? totalOutDegree / nodeCount : 0
    };
  }

  /**
   * 使相关缓存失效
   */
  private invalidateRelatedCache(name: string): void {
    // 移除自身的缓存
    this.cache.delete(name);

    // 移除依赖此插件的插件的缓存
    const node = this.graph.nodes.get(name);
    if (node) {
      for (const dependent of node.dependents) {
        this.cache.delete(dependent);
      }
    }
  }
}

export default DependencyResolver;
