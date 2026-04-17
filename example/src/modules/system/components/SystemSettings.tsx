/**
 * @fileoverview 系统设置组件
 * @description 展示权限控制和系统配置
 * @module modules/system/components/SystemSettings
 */

import React, { useState } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface SystemSettingsProps extends BasePluginProps {}

const SystemSettings: React.FC<SystemSettingsProps> = ({
  pluginId,
  pluginName
}) => {
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    autoSave: true,
    language: 'zh-CN',
    debugMode: false
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const settingItems = [
    { key: 'darkMode', label: '深色模式', icon: '🌙', description: '切换深色主题' },
    { key: 'notifications', label: '消息通知', icon: '🔔', description: '接收系统通知' },
    { key: 'autoSave', label: '自动保存', icon: '💾', description: '自动保存更改' },
    { key: 'debugMode', label: '调试模式', icon: '🐛', description: '启用详细日志' }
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
      <h3 style={{ margin: '0 0 20px 0', color: '#2c3e50' }}>系统设置</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {settingItems.map((item) => {
          const isEnabled = settings[item.key as keyof typeof settings];
          return (
            <div
              key={item.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '16px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: `2px solid ${isEnabled ? '#3498db' : 'transparent'}`,
                transition: 'all 0.2s'
              }}
            >
              <span style={{ fontSize: '24px', marginRight: '16px' }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: '#2c3e50' }}>{item.label}</div>
                <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '2px' }}>
                  {item.description}
                </div>
              </div>
              <button
                onClick={() => toggleSetting(item.key as keyof typeof settings)}
                style={{
                  width: '48px',
                  height: '28px',
                  borderRadius: '14px',
                  border: 'none',
                  backgroundColor: isEnabled ? '#3498db' : '#bdc3c7',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'background-color 0.2s'
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: isEnabled ? '22px' : '2px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    transition: 'left 0.2s',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* 语言选择 */}
      <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #ecf0f1' }}>
        <label style={{ display: 'block', marginBottom: '8px', color: '#2c3e50', fontWeight: 500 }}>
          语言设置
        </label>
        <select
          value={settings.language}
          onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value }))}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid #bdc3c7',
            fontSize: '14px'
          }}
        >
          <option value="zh-CN">简体中文</option>
          <option value="en-US">English</option>
          <option value="ja-JP">日本語</option>
        </select>
      </div>

      {/* 保存按钮 */}
      <button
        style={{
          width: '100%',
          marginTop: '20px',
          padding: '12px',
          backgroundColor: '#27ae60',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 600
        }}
        onClick={() => alert('设置已保存！')}
      >
        保存设置
      </button>
    </div>
  );
};

export default SystemSettings;
