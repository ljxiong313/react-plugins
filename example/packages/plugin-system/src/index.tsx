/**
 * @fileoverview 系统管理插件模块入口
 * @description 展示完整权限控制和系统设置功能
 * @module @demo/plugin-system
 */

import React from 'react';
import { BasePluginProps } from '@spes/react-plugins';
import SystemSettings from './components/SystemSettings';
import PluginManager from './components/PluginManager';

// 模块声明
const moduleDeclaration = {
  name: 'system',
  version: '1.0.0',
  description: '系统管理模块 - 系统设置和插件管理',
  dependencies: ['user', 'billing', 'analytics'],
  plugins: [
    // 系统设置 - 需要管理员权限
    {
      section: 'settings',
      config: {
        component: SystemSettings,
        name: 'system-settings',
        version: '1.0.0',
        module: 'system',
        // 严格的权限控制
        permissions: ['system:read', 'system:write', 'system:admin'],
        roles: ['admin', 'system'],
        // 性能预算
        memoryBudget: 20,
        renderBudget: 30,
        // 调试配置
        debug: {
          verbose: true,
          performance: true
        },
        tags: ['system', 'settings', 'admin'],
        author: {
          name: 'System Team',
          email: 'system@company.com'
        },
        createdAt: '2024-01-01',
        updatedAt: '2024-01-15',
        lifecycle: {
          beforeActivate: () => {
            console.log('[System] 系统设置插件即将激活');
            // 检查权限
            const hasPermission = true; // 实际项目中检查用户权限
            if (!hasPermission) {
              console.warn('[System] 用户没有权限访问系统设置');
              return false;
            }
            return true;
          },
          onActivate: () => {
            console.log('[System] 系统设置插件已激活');
          },
          onDeactivate: () => {
            console.log('[System] 系统设置插件已停用');
          }
        }
      }
    },
    // 插件管理器 - 仅超级管理员
    {
      section: 'settings',
      config: {
        component: PluginManager,
        name: 'system-plugin-manager',
        version: '1.0.0',
        module: 'system',
        after: 'system-settings',
        permissions: ['system:admin', 'plugin:manage'],
        roles: ['admin'],
        memoryBudget: 15,
        renderBudget: 20,
        tags: ['system', 'plugins', 'admin'],
        author: {
          name: 'System Team',
          email: 'system@company.com'
        },
        createdAt: '2024-01-01'
      }
    }
  ]
};

// 注册到全局
if (typeof window !== 'undefined') {
  (window as any).__PLUGIN_MODULES__ = (window as any).__PLUGIN_MODULES__ || {};
  (window as any).__PLUGIN_MODULES__.system = moduleDeclaration;
  console.log('[PluginSystem] 系统模块已注册');
}

export default moduleDeclaration;
