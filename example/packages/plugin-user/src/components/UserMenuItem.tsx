/**
 * @fileoverview 用户菜单项组件
 * @module UserMenuItem
 */

import React, { useState } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

const UserMenuItem: React.FC<BasePluginProps> = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const menuItems = [
    { label: '个人中心', icon: '👤', href: '#profile' },
    { label: '账号设置', icon: '⚙️', href: '#settings' },
    { label: '退出登录', icon: '🚪', href: '#logout' }
  ];

  return (
    <div>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          width: '100%',
          padding: '12px 16px',
          backgroundColor: 'transparent',
          border: 'none',
          color: 'white',
          textAlign: 'left',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderRadius: '4px',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#465669';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span>👤</span>
          <span>用户管理</span>
        </span>
        <span style={{
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s'
        }}>
          ▼
        </span>
      </button>
      
      {isExpanded && (
        <div style={{ paddingLeft: '20px', marginTop: '4px' }}>
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              style={{
                display: 'block',
                padding: '8px 16px',
                color: '#bdc3c7',
                textDecoration: 'none',
                fontSize: '14px',
                borderRadius: '4px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.backgroundColor = '#465669';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#bdc3c7';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <span style={{ marginRight: '8px' }}>{item.icon}</span>
              {item.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserMenuItem;
