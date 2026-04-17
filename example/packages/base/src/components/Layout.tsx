/**
 * @fileoverview Base 布局组件
 * @description 提供插件渲染的容器布局
 * @module components/Layout
 */

import React, { useState } from 'react';
import { Plugins, PluginStoreProvider } from '@spes/react-plugins';
import { store } from '../core/PluginHost';

const Layout: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'settings'>('dashboard');

  return (
    <PluginStoreProvider store={store}>
      <div style={{ minHeight: '100vh', backgroundColor: '#ecf0f1' }}>
        {/* Header */}
        <header style={{
          width: '100%',
          height: '64px',
          backgroundColor: '#2c3e50',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
        }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>
              React Plugins
            </h1>
            <span style={{
              marginLeft: '12px',
              padding: '2px 8px',
              backgroundColor: '#3498db',
              borderRadius: '4px',
              fontSize: '12px'
            }}>
              Base + 子模块
            </span>
          </div>
          <Plugins section="header" />
        </header>

        {/* Sidebar */}
        <aside style={{
          width: '240px',
          minHeight: 'calc(100vh - 64px)',
          backgroundColor: '#34495e',
          color: 'white',
          padding: '20px 0',
          position: 'fixed',
          top: '64px',
          left: 0,
          overflowY: 'auto'
        }}>
          <nav style={{ padding: '0 16px' }}>
            <h3 style={{
              margin: '0 0 16px 0',
              padding: '0 8px',
              fontSize: '12px',
              textTransform: 'uppercase',
              color: '#95a5a6',
              letterSpacing: '1px'
            }}>
              导航菜单
            </h3>
            <Plugins section="sidebar" />
          </nav>

          <div style={{
            marginTop: '32px',
            padding: '16px',
            borderTop: '1px solid #465669'
          }}>
            <h3 style={{
              margin: '0 0 16px 0',
              fontSize: '12px',
              textTransform: 'uppercase',
              color: '#95a5a6',
              letterSpacing: '1px'
            }}>
              快捷工具
            </h3>
            <Plugins section="sidebar-tools" />
          </div>
        </aside>

        {/* Main Content */}
        <main style={{
          marginLeft: '240px',
          marginTop: '64px',
          padding: '24px',
          minHeight: 'calc(100vh - 64px)'
        }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '24px',
            borderBottom: '2px solid #bdc3c7',
            paddingBottom: '12px'
          }}>
            {(['dashboard', 'settings'] as const).map((tab) => (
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
                {tab === 'dashboard' ? '仪表盘' : '系统设置'}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'dashboard' && (
            <div>
              <h2 style={{ marginTop: 0, color: '#2c3e50' }}>仪表盘</h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px',
                marginTop: '20px'
              }}>
                <Plugins section="dashboard" />
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h2 style={{ marginTop: 0, color: '#2c3e50' }}>系统设置</h2>
              <div style={{ marginTop: '20px' }}>
                <Plugins section="settings" />
              </div>
            </div>
          )}

          {/* Modals */}
          <Plugins section="modals" />
        </main>

        {/* Notifications */}
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '24px',
          width: '300px',
          zIndex: 9999
        }}>
          <Plugins section="notifications" />
        </div>
      </div>
    </PluginStoreProvider>
  );
};

export default Layout;
