/**
 * @fileoverview 循环依赖检测器
 * @description 运行时检测循环依赖，生成 Mermaid/DOT 可视化报告
 * @module core/CircularDependencyDetector
 * @author react-plugins
 * @version 0.3.1
 */

import {
  CircularDependencyReport,
  DependencyGraph
} from '../types/strict';
import { PluginOption } from '../types';

/**
 * 循环依赖检测器
 * 支持运行时检测和构建时静态分析
 */
export class CircularDependencyDetector {
  private dependencyGraph: DependencyGraph;
  private plugins: Map<string, PluginOption>;

  constructor(plugins?: Map<string, PluginOption>) {
    this.plugins = plugins || new Map();
    this.dependencyGraph = {
      nodes: new Map(),
      edges: []
    };
    this.buildGraph();
  }

  /**
   * 添加插件到检测器
   */
  addPlugin(plugin: PluginOption): void {
    const name = plugin.name || '';
    this.plugins.set(name, plugin);
    this.addToGraph(plugin);
  }

  /**
   * 移除插件
   */
  removePlugin(name: string): void {
    this.plugins.delete(name);
    this.removeFromGraph(name);
  }

  /**
   * 运行时检测循环依赖
   * 使用 Tarjan 算法查找强连通分量
   */
  detectAtRuntime(): CircularDependencyReport {
    const cycles: string[][] = [];
    const affectedPlugins = new Set<string>();

    // 使用 DFS 检测循环
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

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

      const nodeData = this.dependencyGraph.nodes.get(node);
      if (nodeData) {
        for (const dep of nodeData.dependencies) {
          dfs(dep, [...path]);
        }
      }

      path.pop();
      recursionStack.delete(node);
    };

    for (const name of this.dependencyGraph.nodes.keys()) {
      if (!visited.has(name)) {
        dfs(name, []);
      }
    }

    return this.createReport(cycles, affectedPlugins);
  }

  /**
   * 批量检测（用于初始化时）
   */
  detectAll(): CircularDependencyReport {
    return this.detectAtRuntime();
  }

  /**
   * 检测特定插件的循环依赖
   */
  detectForPlugin(pluginName: string): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const dfs = (node: string, path: string[]): void => {
      if (recursionStack.has(node)) {
        const cycleStart = path.indexOf(node);
        const cycle = path.slice(cycleStart).concat(node);
        
        // 只包含目标插件的循环
        if (cycle.includes(pluginName)) {
          cycles.push(cycle);
        }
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

    dfs(pluginName, []);
    return cycles;
  }

  /**
   * 生成可视化报告
   */
  generateReport(): {
    cycles: string[][];
    graph: {
      nodes: Array<{ id: string; label: string; inCycle: boolean }>;
      edges: Array<{ from: string; to: string; inCycle: boolean }>;
    };
    summary: {
      totalPlugins: number;
      pluginsInCycle: number;
      cycleCount: number;
      longestCycle: number;
    };
  } {
    const report = this.detectAtRuntime();
    const pluginsInCycle = new Set<string>();
    
    for (const cycle of report.cycles) {
      for (const plugin of cycle) {
        pluginsInCycle.add(plugin);
      }
    }

    // 构建可视化图
    const nodes: Array<{ id: string; label: string; inCycle: boolean }> = [];
    const edges: Array<{ from: string; to: string; inCycle: boolean }> = [];

    for (const [name, node] of this.dependencyGraph.nodes) {
      nodes.push({
        id: name,
        label: name,
        inCycle: pluginsInCycle.has(name)
      });

      for (const dep of node.dependencies) {
        const inCycle = pluginsInCycle.has(name) && pluginsInCycle.has(dep);
        edges.push({
          from: name,
          to: dep,
          inCycle
        });
      }
    }

    // 计算最长循环
    let longestCycle = 0;
    for (const cycle of report.cycles) {
      longestCycle = Math.max(longestCycle, cycle.length);
    }

    return {
      cycles: report.cycles,
      graph: { nodes, edges },
      summary: {
        totalPlugins: this.plugins.size,
        pluginsInCycle: pluginsInCycle.size,
        cycleCount: report.cycles.length,
        longestCycle
      }
    };
  }

  /**
   * 生成 Mermaid 图表代码
   */
  generateMermaidDiagram(): string {
    const report = this.generateReport();
    let diagram = 'graph TD\n';

    // 添加节点
    for (const node of report.graph.nodes) {
      const style = node.inCycle ? ':::cycle' : '';
      diagram += `  ${node.id}["${node.label}"]${style}\n`;
    }

    // 添加边
    for (const edge of report.graph.edges) {
      const style = edge.inCycle ? ' -->|' : ' -->';
      diagram += `  ${edge.from}${style}${edge.inCycle ? '循环依赖|' : ''} ${edge.to}\n`;
    }

    // 添加样式类
    diagram += '\n  classDef cycle fill:#f96,stroke:#333,stroke-width:2px\n';

    return diagram;
  }

  /**
   * 生成 DOT 格式（用于 Graphviz）
   */
  generateDotGraph(): string {
    const report = this.generateReport();
    let dot = 'digraph PluginDependencies {\n';
    dot += '  rankdir=TB;\n';
    dot += '  node [shape=box];\n\n';

    // 添加节点
    for (const node of report.graph.nodes) {
      const color = node.inCycle ? ' fillcolor="#ff9999" style=filled' : '';
      dot += `  "${node.id}" [label="${node.label}"${color}];\n`;
    }

    dot += '\n';

    // 添加边
    for (const edge of report.graph.edges) {
      const color = edge.inCycle ? ' [color=red,penwidth=2]' : '';
      dot += `  "${edge.from}" -> "${edge.to}"${color};\n`;
    }

    dot += '}\n';
    return dot;
  }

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
  }> {
    const report = this.detectAtRuntime();
    const result: Array<{
      cycle: string[];
      suggestions: Array<{
        action: 'remove' | 'refactor' | 'extract';
        edge: [string, string];
        description: string;
      }>;
    }> = [];

    for (const cycle of report.cycles) {
      const suggestions: Array<{
        action: 'remove' | 'refactor' | 'extract';
        edge: [string, string];
        description: string;
      }> = [];

      // 为循环中的每条边生成建议
      for (let i = 0; i < cycle.length - 1; i++) {
        const from = cycle[i];
        const to = cycle[i + 1];
        
        const plugin = this.plugins.get(from);
        const isOptional = plugin?.optionalDependencies?.some(
          dep => dep.split('@')[0] === to
        );

        if (isOptional) {
          suggestions.push({
            action: 'remove',
            edge: [from, to],
            description: `移除 "${from}" 对 "${to}" 的可选依赖`
          });
        } else {
          suggestions.push({
            action: 'refactor',
            edge: [from, to],
            description: `重构 "${from}" 和 "${to}"，提取公共依赖`
          });
        }
      }

      result.push({ cycle, suggestions });
    }

    return result;
  }

  /**
   * 静态分析文件（用于构建时检测）
   * 注意：此方法需要在 Node.js 环境中运行
   */
  static async analyzeBuild(
    files: string[],
    options?: {
      parser?: (file: string) => Promise<{ imports: string[]; exports: string[] }>;
    }
  ): Promise<CircularDependencyReport> {
    // 构建依赖图
    const graph: Map<string, Set<string>> = new Map();

    for (const file of files) {
      try {
        // 使用提供的解析器或默认解析器
        const parser = options?.parser || CircularDependencyDetector.defaultParser;
        const { imports } = await parser(file);
        
        graph.set(file, new Set(imports));
      } catch (error) {
        console.warn(`Failed to parse ${file}:`, error);
      }
    }

    // 检测循环
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const dfs = (file: string, path: string[]): void => {
      if (recursionStack.has(file)) {
        const cycleStart = path.indexOf(file);
        cycles.push(path.slice(cycleStart).concat(file));
        return;
      }

      if (visited.has(file)) {
        return;
      }

      visited.add(file);
      recursionStack.add(file);
      path.push(file);

      const deps = graph.get(file);
      if (deps) {
        for (const dep of deps) {
          if (graph.has(dep)) {
            dfs(dep, [...path]);
          }
        }
      }

      path.pop();
      recursionStack.delete(file);
    };

    for (const file of files) {
      if (!visited.has(file)) {
        dfs(file, []);
      }
    }

    const affectedFiles = new Set<string>();
    for (const cycle of cycles) {
      for (const file of cycle) {
        affectedFiles.add(file);
      }
    }

    let severity: 'warning' | 'error' | 'critical' = 'warning';
    if (cycles.length > 10) {
      severity = 'critical';
    } else if (cycles.length > 5) {
      severity = 'error';
    }

    return {
      hasCircular: cycles.length > 0,
      cycles,
      affectedPlugins: affectedFiles.size,
      detectedAt: new Date(),
      severity
    };
  }

  /**
   * 默认文件解析器（简单实现）
   */
  private static async defaultParser(
    _file: string
  ): Promise<{ imports: string[]; exports: string[] }> {
    // 这是一个占位符实现
    // 实际实现应该使用 AST 解析器（如 @babel/parser 或 typescript）
    return { imports: [], exports: [] };
  }

  // ============ 私有方法 ============

  private buildGraph(): void {
    for (const plugin of this.plugins.values()) {
      this.addToGraph(plugin);
    }
  }

  private addToGraph(plugin: PluginOption): void {
    const allDeps = [
      ...(plugin.dependencies || []),
      ...(plugin.optionalDependencies || [])
    ].map(dep => dep.split('@')[0]);

    const pluginName = plugin.name || '';

    this.dependencyGraph.nodes.set(pluginName, {
      name: pluginName,
      inDegree: 0,
      outDegree: allDeps.length,
      dependencies: allDeps,
      dependents: []
    });

    for (const dep of allDeps) {
      this.dependencyGraph.edges.push([pluginName, dep]);

      const depNode = this.dependencyGraph.nodes.get(dep);
      if (depNode) {
        depNode.inDegree++;
        depNode.dependents.push(pluginName);
      }
    }
  }

  private removeFromGraph(name: string): void {
    const node = this.dependencyGraph.nodes.get(name);
    if (!node) return;

    // 移除边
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

  private createReport(
    cycles: string[][],
    affectedPlugins: Set<string>
  ): CircularDependencyReport {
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
}

export default CircularDependencyDetector;
