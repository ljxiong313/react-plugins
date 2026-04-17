/**
 * @fileoverview 用户资料组件
 * @module UserProfileWidget
 */

import React from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface UserProfileProps extends BasePluginProps {
  userName?: string;
  userEmail?: string;
  avatarUrl?: string;
}

const UserProfileWidget: React.FC<UserProfileProps> = ({
  userName = '张三',
  userEmail = 'zhangsan@example.com',
  avatarUrl = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
}) => {
  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 16px 0', color: '#2c3e50' }}>用户资料</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <img
          src={avatarUrl}
          alt="Avatar"
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            border: '3px solid #3498db'
          }}
        />
        <div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: '#2c3e50' }}>
            {userName}
          </div>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>
            {userEmail}
          </div>
          <div style={{
            display: 'inline-block',
            marginTop: '8px',
            padding: '4px 12px',
            backgroundColor: '#e8f5e9',
            color: '#2e7d32',
            borderRadius: '12px',
            fontSize: '12px'
          }}>
            在线
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileWidget;
