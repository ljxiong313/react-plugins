/**
 * @fileoverview 账单管理插件模块入口
 * @description 依赖用户模块，展示依赖管理和生命周期
 * @module @demo/plugin-billing
 */

import React from 'react';
import { BasePluginProps } from '@spes/react-plugins';
import BillingDashboard from './components/BillingDashboard';
import BillingQuickAction from './components/BillingQuickAction';

// 模块声明
const moduleDeclaration = {
  name: 'billing',
  version: '2.0.0',
  description: '账单管理模块 - 提供账单统计和交易记录',
  dependencies: ['user'], // 依赖用户模块
  plugins: [
    // 仪表盘 - 账单卡片 (依赖 user-profile，after user-stats)
    {
      section: 'dashboard',
      config: {
        component: BillingDashboard,
        name: 'billing-dashboard',
        version: '2.0.0',
        module: 'billing',
        dependencies: ['user-profile'], // 依赖用户资料插件
        after: 'user-stats', // 在用户统计之后加载
        tags: ['billing', 'finance', 'core'],
        lifecycle: {
          beforeActivate: () => {
            console.log('[Billing] 账单插件即将激活');
            // 检查依赖是否已加载
            const modules = (window as any).__PLUGIN_MODULES__ || {};
            if (!modules.user) {
              console.warn('[Billing] 警告：用户模块未加载');
              return false;
            }
            return true;
          },
          onActivate: () => {
            console.log('[Billing] 账单插件已激活');
          },
          onDeactivate: () => {
            console.log('[Billing] 账单插件已停用');
          },
          onDestroy: () => {
            console.log('[Billing] 账单插件已销毁');
          }
        },
        author: {
          name: 'Billing Team',
          email: 'billing@company.com'
        },
        createdAt: '2024-01-01',
        updatedAt: '2024-01-15'
      }
    },
    // 侧边栏快捷操作
    {
      section: 'sidebar-tools',
      config: {
        component: BillingQuickAction,
        name: 'billing-quick-action',
        version: '1.0.0',
        module: 'billing',
        auto: true,
        tags: ['billing', 'quick-action']
      }
    }
  ]
};

// 注册到全局
if (typeof window !== 'undefined') {
  (window as any).__PLUGIN_MODULES__ = (window as any).__PLUGIN_MODULES__ || {};
  (window as any).__PLUGIN_MODULES__.billing = moduleDeclaration;
  console.log('[PluginBilling] 账单模块已注册');
}

export default moduleDeclaration;
