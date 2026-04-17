/**
 * @fileoverview 分析模块入口
 * @description 展示事件通信和实时数据更新
 * @module modules/analytics
 */

import React from 'react';
import { store } from '../../core/pluginSystem';
import AnalyticsChart from './components/AnalyticsChart';

// ============================================
// 注册分析图表插件
// 依赖: user-profile, billing-dashboard
// 特性: 实时数据、事件监听
// ============================================
store.registerPlugin('dashboard', {
  component: AnalyticsChart,
  name: 'analytics-chart',
  version: '1.5.0',
  module: 'analytics',
  displayName: '数据分析',
  description: '实时数据可视化和分析',
  
  // 依赖多个插件
  dependencies: ['user-profile', 'billing-dashboard'],
  
  // 加载顺序
  after: 'billing-dashboard',
  
  // 性能预算
  memoryBudget: 30,
  renderBudget: 50,
  
  tags: ['analytics', 'charts', 'realtime']
});

// ============================================
// 注册侧边栏导航
// ============================================
const AnalyticsNav = () => (
  <a
    href="#analytics"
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
    <span style={{ marginRight: '12px' }}>📈</span>
    <span>数据分析</span>
  </a>
);

store.registerPlugin('sidebar', {
  component: AnalyticsNav,
  name: 'analytics-nav',
  version: '1.5.0',
  module: 'analytics',
  after: 'billing-nav',
  tags: ['analytics', 'navigation']
});

// ============================================
// 注册实时数据指示器
// ============================================
const RealtimeIndicator = () => {
  const [isOnline, setIsOnline] = React.useState(true);
  
  React.useEffect(() => {
    const interval = setInterval(() => {
      setIsOnline(prev => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        backgroundColor: isOnline ? '#d5f4e6' : '#fadbd8',
        borderRadius: '6px',
        fontSize: '12px'
      }}
    >
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: isOnline ? '#27ae60' : '#e74c3c',
          animation: isOnline ? 'pulse 2s infinite' : 'none'
        }}
      />
      <span style={{ color: isOnline ? '#27ae60' : '#e74c3c' }}>
        {isOnline ? '实时数据连接中' : '数据同步中...'}
      </span>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

store.registerPlugin('header', {
  component: RealtimeIndicator,
  name: 'analytics-realtime',
  version: '1.5.0',
  module: 'analytics',
  auto: true,
  tags: ['analytics', 'realtime', 'indicator']
});

console.log('[Analytics Module] 分析模块已加载，依赖:', ['user-profile', 'billing-dashboard']);
