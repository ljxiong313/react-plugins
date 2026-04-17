/**
 * @fileoverview 核心插件系统配置
 * @description 展示 PluginStore、ModuleManager、事件总线等核心功能
 * @module core/pluginSystem
 * @author react-plugins
 * @version 1.0.0
 */

import { PluginStore, ModuleManager} from '@spes/react-plugins';

// ============================================
// 1. 创建核心实例
// ============================================

export const moduleManager = new ModuleManager();
export const store = new PluginStore();

// ============================================
// 2. 注册系统模块（展示模块管理）
// ============================================

// 用户模块 - 基础模块，无依赖
moduleManager.registerModule({
  name: 'user',
  version: '1.0.0',
  description: '用户管理模块'
});

// 账单模块 - 依赖用户模块
moduleManager.registerModule({
  name: 'billing',
  version: '2.0.0',
  dependencies: ['user'],
  description: '账单管理模块'
});

// 分析模块 - 依赖用户和账单模块
moduleManager.registerModule({
  name: 'analytics',
  version: '1.5.0',
  dependencies: ['user', 'billing'],
  description: '数据分析模块'
});

// 系统模块 - 基础模块
moduleManager.registerModule({
  name: 'system',
  version: '1.0.0',
  description: '系统管理模块'
});

// ============================================
// 3. 模块加载顺序（拓扑排序）
// ============================================

export const moduleLoadOrder = moduleManager.resolveModuleOrder();
console.log('[PluginSystem] 模块加载顺序:', moduleLoadOrder);

// ============================================
// 4. 全局事件监听（展示事件系统）
// ============================================

store.on('plugin:registered', (data: any) => {
  console.log('[Event] 插件已注册:', data);
});

store.on('plugin:removed', (data: any) => {
  console.log('[Event] 插件已移除:', data);
});

// ============================================
// 5. 插件状态监控
// ============================================

export const pluginMetrics = {
  registerCount: 0,
  removeCount: 0,
  errorCount: 0,
  startTime: Date.now()
};

store.on('plugin:registered', () => {
  pluginMetrics.registerCount++;
});

store.on('plugin:removed', () => {
  pluginMetrics.removeCount++;
});

// ============================================
// 6. 辅助函数
// ============================================

/**
 * 获取插件系统状态报告
 */
export function getSystemReport() {
  return {
    modules: {
      count: moduleManager.getAllModules().length,
      loadOrder: moduleLoadOrder,
      all: moduleManager.getAllModules()
    },
    plugins: {
      sections: store.getSections(),
      metrics: pluginMetrics,
      uptime: Date.now() - pluginMetrics.startTime
    }
  };
}

/**
 * 打印系统报告到控制台
 */
export function printSystemReport() {
  const report = getSystemReport();
  console.group('=== React Plugins 系统报告 ===');
  console.log('模块数量:', report.modules.count);
  console.log('加载顺序:', report.modules.loadOrder.join(' → '));
  console.log('插件区域:', report.plugins.sections.join(', '));
  console.log('注册次数:', report.plugins.metrics.registerCount);
  console.log('运行时间:', report.plugins.uptime, 'ms');
  console.groupEnd();
}

export default store;
