/**
 * @fileoverview 用户模块入口
 * @description 注册用户相关的插件，展示基础插件注册和 auto/before/after 用法
 * @module modules/user
 */

import React from 'react';
import { store } from '../../core/pluginSystem';
import UserProfileWidget from './components/UserProfileWidget';
import UserStatsWidget from './components/UserStatsWidget';

// ============================================
// 注册用户资料插件（自动加载）
// ============================================
store.registerPlugin('dashboard', {
  component: UserProfileWidget,
  name: 'user-profile',
  version: '1.0.0',
  module: 'user',
  displayName: '用户资料',
  description: '展示和编辑用户基本信息',
  auto: true,
  tags: ['user', 'profile', 'core']
});

// ============================================
// 注册用户统计插件（在资料插件之后渲染）
// ============================================
store.registerPlugin('dashboard', {
  component: UserStatsWidget,
  name: 'user-stats',
  version: '1.0.0',
  module: 'user',
  displayName: '用户统计',
  description: '展示用户数据统计信息',
  after: 'user-profile',
  tags: ['user', 'stats', 'analytics']
});

// ============================================
// 注册侧边栏导航项
// ============================================
const UserNav = () => (
  <a
    href="#user"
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
    <span style={{ marginRight: '12px' }}>👤</span>
    <span>用户管理</span>
  </a>
);

store.registerPlugin('sidebar', {
  component: UserNav,
  name: 'user-nav',
  version: '1.0.0',
  module: 'user',
  auto: true
});

// ============================================
// 注册快捷工具
// ============================================
const QuickAddButton = () => (
  <button
    style={{
      width: '100%',
      padding: '10px',
      backgroundColor: '#27ae60',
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
    onClick={() => alert('快速添加用户功能')}
  >
    <span>+</span>
    <span>添加用户</span>
  </button>
);

store.registerPlugin('sidebar-tools', {
  component: QuickAddButton,
  name: 'user-quick-add',
  version: '1.0.0',
  module: 'user'
});

console.log('[User Module] 用户模块已加载');
