/**
 * @fileoverview 账单模块入口
 * @description 展示依赖管理、生命周期钩子和懒加载
 * @module modules/billing
 */

import React from 'react';
import { store } from '../../core/pluginSystem';
import BillingDashboard from './components/BillingDashboard';

// ============================================
// 注册账单仪表盘插件
// 依赖: user-profile (展示依赖管理)
// 特性: 懒加载、生命周期钩子
// ============================================
store.registerPlugin('dashboard', {
  component: BillingDashboard,
  name: 'billing-dashboard',
  version: '2.0.0',
  module: 'billing',
  displayName: '账单仪表盘',
  description: '展示账单数据和交易记录',
  
  // 依赖声明 - 依赖用户模块的资料插件
  dependencies: ['user-profile'],
  
  // 加载顺序 - 在用户统计之后渲染
  after: 'user-stats',
  
  // 懒加载配置
  lazy: false,
  
  // 生命周期钩子
  lifecycle: {
    beforeActivate: () => {
      console.log('[Billing] 账单插件即将激活');
      return true;
    },
    onActivate: () => {
      console.log('[Billing] 账单插件已激活');
    },
    onDestroy: () => {
      console.log('[Billing] 账单插件已销毁');
    }
  },
  
  tags: ['billing', 'finance', 'core']
});

// ============================================
// 注册侧边栏导航
// ============================================
const BillingNav = () => (
  <a
    href="#billing"
    style={{
      display: 'flex',
      alignItems: 'center',
      padding: '12px 16px',
      color: 'white',
      textDecoration: 'none',
      borderRadius: '6px',
      transition: 'background-color 0.2s',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = '#465669';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = 'transparent';
    }}
  >
    <span style={{ marginRight: '12px' }}>💰</span>
    <span>账单管理</span>
  </a>
);

store.registerPlugin('sidebar', {
  component: BillingNav,
  name: 'billing-nav',
  version: '2.0.0',
  module: 'billing',
  after: 'user-nav',  // 在用户导航之后
  tags: ['billing', 'navigation']
});

// ============================================
// 注册快捷工具 - 导出账单
// ============================================
const ExportButton = () => (
  <button
    style={{
      width: '100%',
      padding: '10px',
      backgroundColor: '#3498db',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '13px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    }}
    onClick={() => alert('导出账单功能')}
  >
    <span>📊</span>
    <span>导出账单</span>
  </button>
);

store.registerPlugin('sidebar-tools', {
  component: ExportButton,
  name: 'billing-export',
  version: '2.0.0',
  module: 'billing',
  after: 'user-quick-add',
  tags: ['billing', 'tool']
});

console.log('[Billing Module] 账单模块已加载，依赖:', ['user-profile']);
