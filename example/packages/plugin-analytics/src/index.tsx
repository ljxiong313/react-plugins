/**
 * @fileoverview 数据分析插件模块入口
 * @description 展示权限控制和性能预算功能
 * @module @demo/plugin-analytics
 */

import React from 'react';
import { BasePluginProps } from '@spes/react-plugins';
import AnalyticsChart from './components/AnalyticsChart';
import RealtimeMetrics from './components/RealtimeMetrics';

// 模块声明
const moduleDeclaration = {
  name: 'analytics',
  version: '1.0.0',
  description: '数据分析模块 - 实时数据监控和可视化',
  dependencies: ['user'],
  plugins: [
    // 仪表盘 - 分析图表 (展示性能预算)
    {
      section: 'dashboard',
      config: {
        component: AnalyticsChart,
        name: 'analytics-chart',
        version: '1.0.0',
        module: 'analytics',
        after: 'billing-dashboard',
        // 性能预算配置
        memoryBudget: 50, // 50MB 内存预算
        renderBudget: 16, // 16ms 渲染预算 (60fps)
        // 权限控制
        permissions: ['analytics:read', 'analytics:export'],
        roles: ['admin', 'analyst', 'manager'],
        // 调试配置
        debug: {
          verbose: true,
          performance: true
        },
        tags: ['analytics', 'charts', 'data'],
        author: {
          name: 'Analytics Team',
          email: 'analytics@company.com'
        },
        createdAt: '2024-01-01',
        updatedAt: '2024-01-20'
      }
    },
    // Header 区域 - 实时指标 (需要更高权限)
    {
      section: 'header',
      config: {
        component: RealtimeMetrics,
        name: 'analytics-realtime',
        version: '1.0.0',
        module: 'analytics',
        auto: true,
        // 更严格的权限控制
        permissions: ['analytics:read', 'system:monitor'],
        roles: ['admin', 'system'],
        memoryBudget: 30,
        renderBudget: 8, // 更严格的渲染预算
        tags: ['analytics', 'realtime', 'monitoring']
      }
    }
  ]
};

// 注册到全局
if (typeof window !== 'undefined') {
  (window as any).__PLUGIN_MODULES__ = (window as any).__PLUGIN_MODULES__ || {};
  (window as any).__PLUGIN_MODULES__.analytics = moduleDeclaration;
  console.log('[PluginAnalytics] 分析模块已注册');
}

export default moduleDeclaration;
