/**
 * @fileoverview 用户统计组件
 * @module UserStatsWidget
 */

import React from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface UserStatsProps extends BasePluginProps {
  loginCount?: number;
  operationCount?: number;
  todoCount?: number;
}

const UserStatsWidget: React.FC<UserStatsProps> = ({
  loginCount = 128,
  operationCount = 256,
  todoCount = 12
}) => {
  const stats = [
    { label: '登录次数', value: loginCount, color: '#3498db' },
    { label: '操作次数', value: operationCount, color: '#2ecc71' },
    { label: '待办事项', value: todoCount, color: '#e74c3c' }
  ];

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 16px 0', color: '#2c3e50' }}>用户统计</h3>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
        {stats.map((stat) => (
          <div
            key={stat.label}
            style={{
              flex: 1,
              textAlign: 'center',
              padding: '16px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              borderTop: `4px solid ${stat.color}`
            }}
          >
            <div style={{
              fontSize: '28px',
              fontWeight: 700,
              color: stat.color
            }}>
              {stat.value}
            </div>
            <div style={{
              fontSize: '12px',
              color: '#7f8c8d',
              marginTop: '4px'
            }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserStatsWidget;
