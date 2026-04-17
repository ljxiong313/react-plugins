/**
 * @fileoverview 系统模块入口
 * @description 展示权限控制、性能预算和调试功能
 * @module modules/system
 */

import React from 'react';
import { store } from '../../core/pluginSystem';
import SystemSettings from './components/SystemSettings';

// ============================================
// 注册系统设置插件
// 特性: 权限控制、性能预算、调试配置
// ============================================
store.registerPlugin('settings', {
  component: SystemSettings,
  name: 'system-settings',
  version: '1.0.0',
  module: 'system',
  displayName: '系统设置',
  description: '系统配置和权限管理',
  
  // 权限控制 - 需要管理员权限
  permissions: ['system:read', 'system:write'],
  roles: ['admin', 'system'],
  
  // 性能预算
  memoryBudget: 20,
  renderBudget: 30,
  
  // 调试配置
  debug: {
    verbose: true,
    performance: true
  },
  
  // 标签
  tags: ['system', 'settings', 'admin'],
  
  // 作者信息
  author: {
    name: 'System Team',
    email: 'system@company.com'
  },
  
  // 时间戳
  createdAt: '2024-01-01',
  updatedAt: '2024-01-15'
});

// ============================================
// 注册侧边栏导航
// ============================================
const SystemNav = () => (
  <a
    href="#system"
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
    <span style={{ marginRight: '12px' }}>⚙️</span>
    <span>系统设置</span>
  </a>
);

store.registerPlugin('sidebar', {
  component: SystemNav,
  name: 'system-nav',
  version: '1.0.0',
  module: 'system',
  after: 'analytics-nav',
  tags: ['system', 'navigation']
});

// ============================================
// 注册系统状态指示器
// ============================================
const SystemStatus = () => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '8px 16px',
      backgroundColor: '#2c3e50',
      borderRadius: '6px',
      color: 'white',
      fontSize: '13px'
    }}
  >
    <span>🟢</span>
    <span>系统正常</span>
    <span style={{ color: '#95a5a6' }}>|</span>
    <span>v1.0.0</span>
  </div>
);

store.registerPlugin('header', {
  component: SystemStatus,
  name: 'system-status',
  version: '1.0.0',
  module: 'system',
  after: 'analytics-realtime',
  tags: ['system', 'status']
});

console.log('[System Module] 系统模块已加载');
