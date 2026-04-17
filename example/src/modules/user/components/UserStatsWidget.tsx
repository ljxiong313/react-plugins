/**
 * @fileoverview 用户统计组件
 * @description 展示用户数据统计信息
 * @module modules/user/components/UserStatsWidget
 */

import React from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface UserStatsWidgetProps extends BasePluginProps {}

const UserStatsWidget: React.FC<UserStatsWidgetProps> = ({
  pluginId,
  pluginName
}) => {
  const stats = [
    { label: '登录次数', value: 128, color: '#3498db' },
    { label: '操作记录', value: 456, color: '#2ecc71' },
    { label: '待办事项', value: 12, color: '#e74c3c' },
    { label: '完成率', value: '87%', color: '#9b59b6' }
  ];

  return (
    <div
      id={pluginId}
      data-plugin={pluginName}
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}
    >
      <h3 style={{ margin: '0 0 16px 0', color: '#2c3e50' }}>用户统计</h3>
      
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px'
        }}
      >
        {stats.map((stat, index) => (
          <div
            key={index}
            style={{
              textAlign: 'center',
              padding: '12px',
              backgroundColor: `${stat.color}15`,
              borderRadius: '6px',
              borderLeft: `4px solid ${stat.color}`
            }}
          >
            <div
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: stat.color
              }}
            >
              {stat.value}
            </div>
            <div
              style={{
                fontSize: '12px',
                color: '#7f8c8d',
                marginTop: '4px'
              }}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserStatsWidget;
