/**
 * @fileoverview 模块管理器
 * @description 管理多个业务模块的注册、依赖解析和生命周期，支持拓扑排序
 * @module core/ModuleManager
 * @author react-plugins
 * @version 0.3.1
 */

import {
  ModuleConfig,
  DependencyCheckResult,
  DependencyGraph,
  DependencyNode,
  IModuleManager
} from '../types/strict';
import { PluginDependencyError } from '../utils/pluginErrors';
import { CACHE_DEFAULTS } from '../utils/const';

/**
 * 模块管理器
 * 管理多个业务模块的注册、依赖解析和生命周期
 */
export class ModuleManager implements IModuleManager {
  private modules: Map<string, ModuleConfig> = new Map();
  private dependencyGraph: DependencyGraph = {
    nodes: new Map(),
    edges: []
  };
  private loadOrder: string[] = [];
  private cache: Map<string, DependencyCheckResult> = new Map();

  /**
   * 注册模块
   */
  registerModule(config: ModuleConfig): void {
    if (this.modules.has(config.name)) {
      console.warn(`Module "${config.name}" is already registered, updating configuration`);
    }

    this.modules.set(config.name, config);
    this.addToDependencyGraph(config);
    this.invalidateCache();
    
    // 重新计算加载顺序
    this.loadOrder = this.resolveModuleOrder();
  }

  /**
   * 获取模块配置
   */
  getModule(name: string): ModuleConfig | undefined {
    return this.modules.get(name);
  }

  /**
   * 获取所有模块
   */
  getAllModules(): ModuleConfig[] {
    return Array.from(this.modules.values());
  }

  /**
   * 获取模块加载顺序（拓扑排序）
   */
  resolveModuleOrder(): string[] {
    if (this.loadOrder.length > 0) {
      return [...this.loadOrder];
    }

    const visited = new Set<string>();
    const temp = new Set<string>();
    const result: string[] = [];

    const visit = (name: string): void => {
      if (temp.has(name)) {
        throw new PluginDependencyError(
          'global',
          name,
          ['circular-dependency-detected']
        );
      }

      if (visited.has(name)) {
        return;
      }

      temp.add(name);
      const module = this.modules.get(name);
      
      if (module?.dependencies) {
        for (const dep of module.dependencies) {
          visit(dep);
        }
      }

      temp.delete(name);
      visited.add(name);
      result.push(name);
    };

    for (const name of this.modules.keys()) {
      if (!visited.has(name)) {
        visit(name);
      }
    }

    this.loadOrder = result;
    return result;
  }

  /**
   * 检查模块依赖
   */
  checkModuleDependencies(moduleName: string): DependencyCheckResult {
    // 检查缓存
    const cached = this.cache.get(moduleName);
    if (cached && Date.now() - cached.timestamp < (cached.ttl || CACHE_DEFAULTS.DEFAULT_TTL)) {
      return cached;
    }

    const module = this.modules.get(moduleName);
    if (!module) {
      return {
        satisfied: false,
        missing: ['module-not-found'],
        versionMismatches: [],
        optionalMissing: [],
        timestamp: Date.now()
      };
    }

    const missing: string[] = [];
    const versionMismatches: Array<{ name: string; required: string; actual: string }> = [];

    if (module.dependencies) {
      for (const dep of module.dependencies) {
        const depModule = this.modules.get(dep);
        if (!depModule) {
          missing.push(dep);
        }
      }
    }

    const result: DependencyCheckResult = {
      satisfied: missing.length === 0 && versionMismatches.length === 0,
      missing,
      versionMismatches,
      optionalMissing: [],
      timestamp: Date.now(),
      ttl: CACHE_DEFAULTS.DEFAULT_TTL
    };

    this.cache.set(moduleName, result);
    return result;
  }

  /**
   * 检查所有模块的依赖
   */
  checkAllDependencies(): Map<string, DependencyCheckResult> {
    const results = new Map<string, DependencyCheckResult>();
    
    for (const name of this.modules.keys()) {
      results.set(name, this.checkModuleDependencies(name));
    }

    return results;
  }

  /**
   * 获取模块依赖图
   */
  getDependencyGraph(): DependencyGraph {
    return {
      nodes: new Map(this.dependencyGraph.nodes),
      edges: [...this.dependencyGraph.edges]
    };
  }

  /**
   * 检测循环依赖
   */
  detectCircularDependencies(): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const dfs = (node: string, path: string[]): void => {
      if (recursionStack.has(node)) {
        const cycleStart = path.indexOf(node);
        cycles.push(path.slice(cycleStart).concat(node));
        return;
      }

      if (visited.has(node)) {
        return;
      }

      visited.add(node);
      recursionStack.add(node);
      path.push(node);

      const nodeData = this.dependencyGraph.nodes.get(node);
      if (nodeData) {
        for (const dep of nodeData.dependencies) {
          dfs(dep, [...path]);
        }
      }

      path.pop();
      recursionStack.delete(node);
    };

    for (const name of this.modules.keys()) {
      if (!visited.has(name)) {
        dfs(name, []);
      }
    }

    return cycles;
  }

  /**
   * 卸载模块
   */
  unregisterModule(name: string): void {
    const module = this.modules.get(name);
    if (!module) {
      return;
    }

    // 检查是否有其他模块依赖此模块
    const dependents = this.getModuleDependents(name);
    if (dependents.length > 0) {
      throw new PluginDependencyError(
        'global',
        name,
        dependents.map(d => `dependent-module:${d}`)
      );
    }

    this.modules.delete(name);
    this.removeFromDependencyGraph(name);
    this.invalidateCache();
    this.loadOrder = this.resolveModuleOrder();
  }

  /**
   * 获取依赖指定模块的所有模块
   */
  getModuleDependents(name: string): string[] {
    const dependents: string[] = [];
    
    for (const [moduleName, module] of this.modules) {
      if (module.dependencies?.includes(name)) {
        dependents.push(moduleName);
      }
    }

    return dependents;
  }

  /**
   * 清空所有模块
   */
  clear(): void {
    this.modules.clear();
    this.dependencyGraph = { nodes: new Map(), edges: [] };
    this.loadOrder = [];
    this.cache.clear();
  }

  /**
   * 添加模块到依赖图
   */
  private addToDependencyGraph(config: ModuleConfig): void {
    const node: DependencyNode = {
      name: config.name,
      inDegree: 0,
      outDegree: config.dependencies?.length || 0,
      dependencies: config.dependencies || [],
      dependents: []
    };

    this.dependencyGraph.nodes.set(config.name, node);

    // 添加边
    if (config.dependencies) {
      for (const dep of config.dependencies) {
        this.dependencyGraph.edges.push([config.name, dep]);
        
        // 更新被依赖节点的入度
        const depNode = this.dependencyGraph.nodes.get(dep);
        if (depNode) {
          depNode.inDegree++;
          depNode.dependents.push(config.name);
        }
      }
    }
  }

  /**
   * 从依赖图中移除模块
   */
  private removeFromDependencyGraph(name: string): void {
    const node = this.dependencyGraph.nodes.get(name);
    if (!node) {
      return;
    }

    // 移除相关边
    this.dependencyGraph.edges = this.dependencyGraph.edges.filter(
      ([from, to]) => from !== name && to !== name
    );

    // 更新依赖节点的入度
    for (const dep of node.dependencies) {
      const depNode = this.dependencyGraph.nodes.get(dep);
      if (depNode) {
        depNode.inDegree = Math.max(0, depNode.inDegree - 1);
        depNode.dependents = depNode.dependents.filter(d => d !== name);
      }
    }

    // 更新被依赖节点的出度
    for (const dependent of node.dependents) {
      const depNode = this.dependencyGraph.nodes.get(dependent);
      if (depNode) {
        depNode.outDegree = Math.max(0, depNode.outDegree - 1);
      }
    }

    this.dependencyGraph.nodes.delete(name);
  }

  /**
   * 使缓存失效
   */
  private invalidateCache(): void {
    this.cache.clear();
  }
}

export default ModuleManager;
