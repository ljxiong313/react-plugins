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
export function validateVersion(required: string, actual: string): boolean {
  if (required === '*' || required === actual) {
    return true;
  }

  const parseVersion = (version: string): number[] => {
    return version.split('.').map((v) => parseInt(v.replace(/[^0-9]/g, ''), 10) || 0);
  };

  const requiredParts = parseVersion(required);
  const actualParts = parseVersion(actual);

  // 处理 ^x.y.z (兼容主版本)
  if (required.startsWith('^')) {
    return (
      actualParts[0] === requiredParts[0] &&
      (actualParts[1] > requiredParts[1] ||
        (actualParts[1] === requiredParts[1] && actualParts[2] >= requiredParts[2]))
    );
  }

  // 处理 ~x.y.z (兼容次版本)
  if (required.startsWith('~')) {
    return (
      actualParts[0] === requiredParts[0] &&
      actualParts[1] === requiredParts[1] &&
      actualParts[2] >= requiredParts[2]
    );
  }

  // 处理 >=x.y.z
  if (required.startsWith('>=')) {
    for (let i = 0; i < 3; i++) {
      if (actualParts[i] > requiredParts[i]) return true;
      if (actualParts[i] < requiredParts[i]) return false;
    }
    return true;
  }

  // 处理 >x.y.z
  if (required.startsWith('>')) {
    for (let i = 0; i < 3; i++) {
      if (actualParts[i] > requiredParts[i]) return true;
      if (actualParts[i] < requiredParts[i]) return false;
    }
    return false;
  }

  // 处理 <=x.y.z
  if (required.startsWith('<=')) {
    for (let i = 0; i < 3; i++) {
      if (actualParts[i] < requiredParts[i]) return true;
      if (actualParts[i] > requiredParts[i]) return false;
    }
    return true;
  }

  // 处理 <x.y.z
  if (required.startsWith('<')) {
    for (let i = 0; i < 3; i++) {
      if (actualParts[i] < requiredParts[i]) return true;
      if (actualParts[i] > requiredParts[i]) return false;
    }
    return false;
  }

  // 处理 x.x 或 x (任意版本)
  if (required.includes('x') || required.includes('X')) {
    const requiredSegments = required.split('.');
    for (let i = 0; i < requiredSegments.length; i++) {
      if (requiredSegments[i].toLowerCase() !== 'x' && requiredSegments[i] !== '*') {
        if (actualParts[i] !== requiredParts[i]) {
          return false;
        }
      }
    }
    return true;
  }

  // 精确匹配
  return (
    actualParts[0] === requiredParts[0] &&
    actualParts[1] === requiredParts[1] &&
    actualParts[2] === requiredParts[2]
  );
}

/**
 * 获取缺失的依赖
 */
export function getMissingDependencies(
  plugin: PluginOption,
  allPlugins: PluginOption[]
): { required: string[]; optional: string[] } {
  const pluginNames = new Set(allPlugins.map((p) => p.name).filter(Boolean));
  const required: string[] = [];
  const optional: string[] = [];

  if (plugin.dependencies) {
    for (const dep of plugin.dependencies) {
      // 支持 "pluginName@version" 格式
      const depName = dep.split('@')[0];
      if (!pluginNames.has(depName)) {
        required.push(dep);
      }
    }
  }

  return { required, optional };
}

/**
 * 检查依赖是否满足
 */
export function checkDependencies(
  plugin: PluginOption,
  allPlugins: PluginOption[],
  checkVersions = false
): { satisfied: boolean; missing: string[]; versionMismatches: Array<{ dep: string; required: string; actual: string }> } {
  const missing: string[] = [];
  const versionMismatches: Array<{ dep: string; required: string; actual: string }> = [];
  const pluginMap = new Map<string, PluginOption>();

  allPlugins.forEach((p) => {
    if (p.name) {
      pluginMap.set(p.name, p);
    }
  });

  const checkDepList = (deps: string[] = [], isOptional = false) => {
    for (const dep of deps) {
      const parts = dep.split('@');
      const depName = parts[0];
      const versionReq = parts[1] || '*';

      const foundPlugin = pluginMap.get(depName);
      if (!foundPlugin) {
        if (!isOptional) {
          missing.push(dep);
        }
        continue;
      }

      if (checkVersions && versionReq !== '*' && foundPlugin.version) {
        if (!validateVersion(versionReq, foundPlugin.version)) {
          versionMismatches.push({
            dep: depName,
            required: versionReq,
            actual: foundPlugin.version
          });
        }
      }
    }
  };

  checkDepList(plugin.dependencies, false);

  return {
    satisfied: missing.length === 0 && versionMismatches.length === 0,
    missing,
    versionMismatches
  };
}

/**
 * 检测循环依赖
 */
export function detectCircularDependency(
  plugin: PluginOption,
  allPlugins: PluginOption[],
  visited: Set<string> = new Set(),
  path: string[] = []
): string[] | null {
  if (!plugin.name) return null;

  // 检查当前路径中是否已存在该插件（发现循环）
  if (path.includes(plugin.name)) {
    const cycleStart = path.indexOf(plugin.name);
    return [...path.slice(cycleStart), plugin.name];
  }

  // 如果已经访问过且不在当前路径中，说明已经检查过，无需重复
  if (visited.has(plugin.name)) {
    return null;
  }

  // 标记为已访问
  visited.add(plugin.name);

  // 将当前插件加入路径
  const newPath = [...path, plugin.name];

  const pluginMap = new Map<string, PluginOption>();
  allPlugins.forEach((p) => {
    if (p.name) {
      pluginMap.set(p.name, p);
    }
  });

  const allDeps = plugin.dependencies || [];

  for (const dep of allDeps) {
    const depName = dep.split('@')[0];
    const depPlugin = pluginMap.get(depName);
    if (depPlugin) {
      const cycle = detectCircularDependency(depPlugin, allPlugins, visited, newPath);
      if (cycle) {
        return cycle;
      }
    }
  }

  return null;
}

/**
 * 拓扑排序 - 根据依赖关系确定加载顺序
 * 返回按依赖顺序排列的插件数组（被依赖的排在前面）
 */
export function resolveLoadOrder(plugins: PluginOption[]): PluginOption[] {
  const pluginMap = new Map<string, PluginOption>();
  const inDegree = new Map<string, number>();
  const adjList = new Map<string, string[]>();

  // 初始化
  plugins.forEach((p) => {
    if (p.name) {
      pluginMap.set(p.name, p);
      inDegree.set(p.name, 0);
      adjList.set(p.name, []);
    }
  });

  // 构建依赖图
  plugins.forEach((p) => {
    if (!p.name) return;

    const deps = p.dependencies || [];
    for (const dep of deps) {
      const depName = dep.split('@')[0];
      if (pluginMap.has(depName)) {
        // depName 必须在 p.name 之前加载
        adjList.get(depName)!.push(p.name);
        inDegree.set(p.name, (inDegree.get(p.name) || 0) + 1);
      }
    }
  });

  // Kahn 算法
  const queue: string[] = [];
  const result: PluginOption[] = [];

  inDegree.forEach((degree, name) => {
    if (degree === 0) {
      queue.push(name);
    }
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    const plugin = pluginMap.get(current);
    if (plugin) {
      result.push(plugin);
    }

    const neighbors = adjList.get(current) || [];
    for (const neighbor of neighbors) {
      const newDegree = (inDegree.get(neighbor) || 0) - 1;
      inDegree.set(neighbor, newDegree);
      if (newDegree === 0) {
        queue.push(neighbor);
      }
    }
  }

  // 如果有剩余节点，说明有循环依赖
  if (result.length !== pluginMap.size) {
    // 添加剩余节点（按原顺序）
    plugins.forEach((p) => {
      if (p.name && !result.find((r) => r.name === p.name)) {
        result.push(p);
      }
    });
  }

  // 添加没有 name 的插件
  plugins.forEach((p) => {
    if (!p.name) {
      result.push(p);
    }
  });

  return result;
}

export default {
  validateVersion,
  getMissingDependencies,
  checkDependencies,
  detectCircularDependency,
  resolveLoadOrder
};
