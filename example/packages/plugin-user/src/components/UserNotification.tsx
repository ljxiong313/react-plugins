/**
 * @fileoverview 用户通知组件
 * @module UserNotification
 */

import React, { useState, useEffect } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface Notification {
  id: number;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: Date;
}

const UserNotification: React.FC<BasePluginProps> = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    // 模拟接收通知
    const timer = setTimeout(() => {
      setNotifications([
        {
          id: 1,
          type: 'success',
          message: '欢迎回来，张三！',
          timestamp: new Date()
        },
        {
          id: 2,
          type: 'info',
          message: '您有 3 条新消息',
          timestamp: new Date()
        }
      ]);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const removeNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getColorByType = (type: string) => {
    switch (type) {
      case 'success': return '#2ecc71';
      case 'warning': return '#f39c12';
      case 'error': return '#e74c3c';
      default: return '#3498db';
    }
  };

  if (notifications.length === 0) return null;

  return (
    <>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            borderLeft: `4px solid ${getColorByType(notification.type)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            animation: 'slideIn 0.3s ease-out'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: getColorByType(notification.type)
            }} />
            <span style={{ color: '#2c3e50', fontSize: '14px' }}>
              {notification.message}
            </span>
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
            style={{
              background: 'none',
              border: 'none',
              color: '#95a5a6',
              cursor: 'pointer',
              fontSize: '18px',
              padding: '4px'
            }}
          >
            ×
          </button>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
};

export default UserNotification;
