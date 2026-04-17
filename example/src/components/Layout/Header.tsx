/**
 * @fileoverview 顶部导航栏组件
 * @description 展示 header 区域的插件渲染
 * @module components/Layout/Header
 */

import React from 'react';
import { Plugins } from '@spes/react-plugins';

const Header: React.FC = () => {
  return (
    <header
      style={{
        width: '100%',
        height: '64px',
        backgroundColor: '#2c3e50',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000
      }}
    >
      <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>
          React Plugins Demo
        </h1>
        <span
          style={{
            marginLeft: '12px',
            padding: '2px 8px',
            backgroundColor: '#3498db',
            borderRadius: '4px',
            fontSize: '12px'
          }}
        >
          v1.0.0
        </span>
      </div>

      {/* Header 插件区域 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Plugins section='header' />
      </div>
    </header>
  );
};

export default Header;
