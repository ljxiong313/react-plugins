/**
 * @fileoverview 侧边栏组件
 * @description 展示 sidebar 区域的插件渲染和导航
 * @module components/Layout/Sidebar
 */

import React from 'react';
import { Plugins } from '@spes/react-plugins';

const Sidebar: React.FC = () => {
  return (
    <aside
      style={{
        width: '240px',
        minHeight: 'calc(100vh - 64px)',
        backgroundColor: '#34495e',
        color: 'white',
        padding: '20px 0',
        position: 'fixed',
        top: '64px',
        left: 0,
        overflowY: 'auto'
      }}
    >
      <nav style={{ padding: '0 16px' }}>
        <h3
          style={{
            margin: '0 0 16px 0',
            padding: '0 8px',
            fontSize: '12px',
            textTransform: 'uppercase',
            color: '#95a5a6',
            letterSpacing: '1px'
          }}
        >
          导航菜单
        </h3>

        {/* Sidebar 插件区域 - 导航项 */}
        <Plugins section='sidebar' />
      </nav>

      <div
        style={{
          marginTop: '32px',
          padding: '16px',
          borderTop: '1px solid #465669'
        }}
      >
        <h3
          style={{
            margin: '0 0 16px 0',
            fontSize: '12px',
            textTransform: 'uppercase',
            color: '#95a5a6',
            letterSpacing: '1px'
          }}
        >
          快捷工具
        </h3>

        {/* Sidebar 插件区域 - 工具项 */}
        <Plugins section='sidebar-tools' />
      </div>
    </aside>
  );
};

export default Sidebar;
