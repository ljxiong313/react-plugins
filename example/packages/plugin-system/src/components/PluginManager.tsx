/**
 * @fileoverview 插件管理器组件
 * @module PluginManager
 */

import React, { useState, useEffect } from 'react';
import { BasePluginProps } from '@spes/react-plugins';

interface PluginInfo {
  name: string;
  version: string;
  description: string;
  status: 'active' | 'inactive' | 'error';
  dependencies: string[];
}

const PluginManager: React.FC<BasePluginProps> = () => {
  const [plugins, setPlugins] = useState<PluginInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 从全局获取已注册的插件模块
    const loadPlugins = () => {
      const modules = (window as any).__PLUGIN_MODULES__ || {};
      const pluginList: PluginInfo[] = Object.entries(modules).map(([name, module]: [string, any]) => ({
        name,
        version: module.version || 'unknown',
        description: module.description || '',
        status: 'active',
        dependencies: module.dependencies || []
      }));
      
      setPlugins(pluginList);
      setIsLoading(false);
    };

    loadPlugins();
    
    // 定期检查新插件
    const interval = setInterval(loadPlugins, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleTogglePlugin = (pluginName: string) => {
    setPlugins(prev => prev.map(p => 
      p.name === pluginName 
        ? { ...p, status: p.status === 'active' ? 'inactive' : 'active' }
        : p
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#2ecc71';
      case 'inactive': return '#95a5a6';
      case 'error': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  if (isLoading) {
    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        textAlign: 'center',
        color: '#7f8c8d'
      }}>
        加载插件列表...
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginTop: '20px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <span style={{ fontSize: '24px' }}>🔌</span>
        <h3 style={{ margin: 0, color: '#2c3e50' }}>插件管理</h3>
        <span style={{
          marginLeft: 'auto',
          padding: '4px 12px',
          backgroundColor: '#e8f5e9',
          color: '#2e7d32',
          borderRadius: '12px',
          fontSize: '12px'
        }}>
          {plugins.filter(p => p.status === 'active').length} / {plugins.length} 运行中
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {plugins.map((plugin) => (
          <div
            key={plugin.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              borderLeft: `4px solid ${getStatusColor(plugin.status)}`
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontWeight: 600, color: '#2c3e50' }}>
                  {plugin.name}
                </span>
                <span style={{
                  padding: '2px 8px',
                  backgroundColor: '#ecf0f1',
                  borderRadius: '4px',
                  fontSize: '11px',
                  color: '#7f8c8d'
                }}>
                  v{plugin.version}
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#7f8c8d', marginBottom: '4px' }}>
                {plugin.description}
              </div>
              {plugin.dependencies.length > 0 && (
                <div style={{ fontSize: '11px', color: '#95a5a6' }}>
                  依赖: {plugin.dependencies.join(', ')}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: getStatusColor(plugin.status),
                animation: plugin.status === 'active' ? 'pulse 2s infinite' : 'none'
              }} />
              <button
                onClick={() => handleTogglePlugin(plugin.name)}
                style={{
                  padding: '6px 16px',
                  backgroundColor: plugin.status === 'active' ? '#e74c3c' : '#2ecc71',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                {plugin.status === 'active' ? '停用' : '启用'}
              </button>
            </div>
          </div>
        ))}

        {plugins.length === 0 && (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#95a5a6',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📦</div>
            <div>暂无已注册插件</div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default PluginManager;
