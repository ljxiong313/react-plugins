/**
 * @fileoverview 用户资料组件
 * @description 展示基础插件组件和 BasePluginProps 的使用
 * @module modules/user/components/UserProfileWidget
 */

import React, { useState } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface UserProfileWidgetProps extends BasePluginProps {
  userName?: string;
  userEmail?: string;
  avatarUrl?: string;
}

const UserProfileWidget: React.FC<UserProfileWidgetProps> = ({
  pluginId,
  pluginName,
  pluginVersion,
  module,
  userName = '张三',
  userEmail = 'zhangsan@example.com',
  avatarUrl = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail);

  return (
    <div
      id={pluginId}
      data-plugin={pluginName}
      data-module={module}
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        maxWidth: '300px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
        <img
          src={avatarUrl}
          alt={name}
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            marginRight: '16px',
            border: '3px solid #3498db'
          }}
        />
        <div>
          <h3 style={{ margin: 0, color: '#2c3e50' }}>{name}</h3>
          <p style={{ margin: '4px 0 0 0', color: '#7f8c8d', fontSize: '14px' }}>
            {email}
          </p>
          {pluginVersion && (
            <span
              style={{
                fontSize: '11px',
                color: '#95a5a6',
                backgroundColor: '#ecf0f1',
                padding: '2px 6px',
                borderRadius: '4px'
              }}
            >
              v{pluginVersion}
            </span>
          )}
        </div>
      </div>

      {isEditing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            type='text'
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7' }}
            placeholder='姓名'
          />
          <input
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7' }}
            placeholder='邮箱'
          />
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button
              onClick={() => setIsEditing(false)}
              style={{
                flex: 1,
                padding: '8px',
                backgroundColor: '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              保存
            </button>
            <button
              onClick={() => setIsEditing(false)}
              style={{
                flex: 1,
                padding: '8px',
                backgroundColor: '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsEditing(true)}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          编辑资料
        </button>
      )}

      <div
        style={{
          marginTop: '12px',
          paddingTop: '12px',
          borderTop: '1px solid #ecf0f1',
          fontSize: '12px',
          color: '#95a5a6'
        }}
      >
        插件: {pluginName}
      </div>
    </div>
  );
};

export default UserProfileWidget;
