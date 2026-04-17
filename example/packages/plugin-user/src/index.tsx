/**
 * @fileoverview 用户管理插件模块入口
 * @description 可独立构建部署的插件模块，注册到 window.__PLUGIN_MODULES__
 * @module @demo/plugin-user
 */

import React from 'react';
import { BasePluginProps } from '@spes/react-plugins';
import UserProfileWidget from './components/UserProfileWidget';
import UserStatsWidget from './components/UserStatsWidget';
import UserMenuItem from './components/UserMenuItem';
import UserNotification from './components/UserNotification';

// 模块声明
const moduleDeclaration = {
  name: 'user',
  version: '1.0.0',
  description: '用户管理模块 - 提供用户资料、统计和通知功能',
  dependencies: [], // 无依赖
  plugins: [
    // 侧边栏菜单项 - auto 自动加载
    {
      section: 'sidebar',
      config: {
        component: UserMenuItem,
        name: 'user-menu',
        version: '1.0.0',
        module: 'user',
        auto: true,
        tags: ['user', 'menu', 'core']
      }
    },
    // 仪表盘 - 用户资料卡片
    {
      section: 'dashboard',
      config: {
        component: UserProfileWidget,
        name: 'user-profile',
        version: '1.0.0',
        module: 'user',
        auto: true,
        tags: ['user', 'profile', 'core'],
        author: {
          name: 'User Team',
          email: 'user@company.com'
        },
        createdAt: '2024-01-01'
      }
    },
    // 仪表盘 - 用户统计卡片 (after user-profile)
    {
      section: 'dashboard',
      config: {
        component: UserStatsWidget,
        name: 'user-stats',
        version: '1.0.0',
        module: 'user',
        after: 'user-profile',
        tags: ['user', 'stats', 'analytics'],
        lifecycle: {
          beforeActivate: () => {
            console.log('[User] 统计插件即将激活');
            return true;
          },
          onActivate: () => {
            console.log('[User] 统计插件已激活');
          }
        }
      }
    },
    // 通知区域
    {
      section: 'notifications',
      config: {
        component: UserNotification,
        name: 'user-notification',
        version: '1.0.0',
        module: 'user',
        auto: true,
        tags: ['user', 'notification']
      }
    }
  ]
};

// 注册到全局
if (typeof window !== 'undefined') {
  (window as any).__PLUGIN_MODULES__ = (window as any).__PLUGIN_MODULES__ || {};
  (window as any).__PLUGIN_MODULES__.user = moduleDeclaration;
  console.log('[PluginUser] 用户模块已注册');
}

export default moduleDeclaration;
