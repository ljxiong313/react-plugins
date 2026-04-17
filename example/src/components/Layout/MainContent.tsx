/**
 * @fileoverview 主内容区域组件
 * @description 展示 dashboard、widgets、modals 等插件区域
 * @module components/Layout/MainContent
 */

import React, { useState } from 'react';
import { Plugins } from '@spes/react-plugins';
import SystemMonitor from '../SystemMonitor';

const MainContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'widgets' | 'settings'>('dashboard');

  return (
    <main
      style={{
        marginLeft: '240px',
        marginTop: '64px',
        padding: '24px',
        minHeight: 'calc(100vh - 64px)',
        backgroundColor: '#ecf0f1'
      }}
    >
      {/* 标签页导航 */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          borderBottom: '2px solid #bdc3c7',
          paddingBottom: '12px'
        }}
      >
        {(['dashboard', 'widgets', 'settings'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: activeTab === tab ? '#3498db' : 'transparent',
              color: activeTab === tab ? 'white' : '#2c3e50',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              textTransform: 'capitalize'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 系统监控面板 */}
      <SystemMonitor />

      {/* 根据当前标签页显示不同内容 */}
      {activeTab === 'dashboard' && (
        <div>
          <h2 style={{ marginTop: 0, color: '#2c3e50' }}>仪表盘</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px',
              marginTop: '20px'
            }}
          >
            <Plugins section='dashboard' />
          </div>
        </div>
      )}

      {activeTab === 'widgets' && (
        <div>
          <h2 style={{ marginTop: 0, color: '#2c3e50' }}>组件库</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginTop: '20px'
            }}
          >
            <Plugins section='widgets' />
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div>
          <h2 style={{ marginTop: 0, color: '#2c3e50' }}>系统设置</h2>
          <div style={{ marginTop: '20px' }}>
            <Plugins section='settings' />
          </div>
        </div>
      )}

      {/* 全局弹窗区域 */}
      <Plugins section='modals' />

      {/* 通知区域 */}
      <div
        style={{
          position: 'fixed',
          top: '80px',
          right: '24px',
          width: '300px',
          zIndex: 9999
        }}
      >
        <Plugins section='notifications' />
      </div>
    </main>
  );
};

export default MainContent;
