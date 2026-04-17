/**
 * @fileoverview 系统设置组件
 * @module SystemSettings
 */

import React, { useState } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface SystemSettingsState {
  darkMode: boolean;
  notifications: boolean;
  autoSave: boolean;
  language: string;
  debugMode: boolean;
}

const SystemSettings: React.FC<BasePluginProps> = () => {
  const [settings, setSettings] = useState<SystemSettingsState>({
    darkMode: false,
    notifications: true,
    autoSave: true,
    language: 'zh-CN',
    debugMode: false
  });

  const [saved, setSaved] = useState(false);

  const handleToggle = (key: keyof SystemSettingsState) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  };

  const handleSave = () => {
    console.log('[SystemSettings] 保存设置:', settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const settingItems = [
    { key: 'darkMode' as const, label: '深色模式', icon: '🌙' },
    { key: 'notifications' as const, label: '启用通知', icon: '🔔' },
    { key: 'autoSave' as const, label: '自动保存', icon: '💾' },
    { key: 'debugMode' as const, label: '调试模式', icon: '🐛' }
  ];

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <span style={{ fontSize: '24px' }}>⚙️</span>
        <h3 style={{ margin: 0, color: '#2c3e50' }}>系统设置</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {settingItems.map((item) => (
          <div
            key={item.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: '#f8f9fa',
              borderRadius: '6px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>{item.icon}</span>
              <span style={{ color: '#2c3e50' }}>{item.label}</span>
            </div>
            <button
              onClick={() => handleToggle(item.key)}
              style={{
                width: '48px',
                height: '24px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: settings[item.key] ? '#2ecc71' : '#bdc3c7',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              <span style={{
                position: 'absolute',
                top: '2px',
                left: settings[item.key] ? '26px' : '2px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: 'white',
                transition: 'left 0.2s'
              }} />
            </button>
          </div>
        ))}

        {/* 语言选择 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          backgroundColor: '#f8f9fa',
          borderRadius: '6px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span>🌐</span>
            <span style={{ color: '#2c3e50' }}>语言</span>
          </div>
          <select
            value={settings.language}
            onChange={(e) => {
              setSettings(prev => ({ ...prev, language: e.target.value }));
              setSaved(false);
            }}
            style={{
              padding: '6px 12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: 'white'
            }}
          >
            <option value="zh-CN">简体中文</option>
            <option value="en-US">English</option>
            <option value="ja-JP">日本語</option>
          </select>
        </div>
      </div>

      {/* 保存按钮 */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
        <button
          onClick={handleSave}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500
          }}
        >
          {saved ? '✓ 已保存' : '保存设置'}
        </button>
        <button
          onClick={() => setSettings({
            darkMode: false,
            notifications: true,
            autoSave: true,
            language: 'zh-CN',
            debugMode: false
          })}
          style={{
            padding: '12px 20px',
            backgroundColor: '#ecf0f1',
            color: '#7f8c8d',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          重置
        </button>
      </div>
    </div>
  );
};

export default SystemSettings;
