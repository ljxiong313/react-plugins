/**
 * @fileoverview 共享类型定义
 * @description 所有插件模块共享的类型定义
 * @module @demo/shared-types
 */

import { BasePluginProps } from '@spes/react-plugins';

// ============================================
// 用户模块类型
// ============================================

export interface UserProfileProps extends BasePluginProps {
  userId?: string;
  userName?: string;
  userEmail?: string;
  avatarUrl?: string;
}

export interface UserStatsProps extends BasePluginProps {
  loginCount?: number;
  operationCount?: number;
  todoCount?: number;
  completionRate?: string;
}

// ============================================
// 账单模块类型
// ============================================

export interface Transaction {
  id: number;
  date: string;
  amount: number;
  status: 'completed' | 'pending' | 'refunded';
  description: string;
}

export interface BillingDashboardProps extends BasePluginProps {
  transactions?: Transaction[];
  totalRevenue?: number;
}

// ============================================
// 分析模块类型
// ============================================

export interface ChartData {
  label: string;
  value: number;
  color: string;
}

export interface AnalyticsChartProps extends BasePluginProps {
  data?: ChartData[];
  metric?: 'visits' | 'revenue' | 'conversion';
}

// ============================================
// 系统模块类型
// ============================================

export interface SystemSettings {
  darkMode: boolean;
  notifications: boolean;
  autoSave: boolean;
  language: string;
  debugMode: boolean;
}

export interface SystemSettingsProps extends BasePluginProps {
  initialSettings?: Partial<SystemSettings>;
}

// ============================================
// 插件声明类型
// ============================================

export interface PluginDeclaration {
  name: string;
  version: string;
  dependencies?: string[];
  plugins: Array<{
    section: string;
    config: any;
  }>;
}

// ============================================
// 窗口扩展
// ============================================

declare global {
  interface Window {
    __PLUGIN_MODULES__: Record<string, PluginDeclaration>;
    __REACT_PLUGINS_BASE__: any;
  }
}

export {};
