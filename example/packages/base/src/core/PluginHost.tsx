/**
 * @fileoverview 插件宿主组件
 * @description 负责检测和加载动态注册的插件模块
 * @module core/PluginHost
 */

import React, { useEffect, useState } from 'react';
import { PluginStore, ModuleManager, HotPlugManager } from '@spes/react-plugins';

// 创建核心实例
export const moduleManager = new ModuleManager();
export const store = new PluginStore();

/**
 * 插件宿主组件
 * 自动检测 window.__PLUGIN_MODULES__ 中注册的插件并加载
 */
const PluginHost: React.FC = () => {
  const [loadedModules, setLoadedModules] = useState<string[]>([]);
  const [isDetecting, setIsDetecting] = useState(true);

  useEffect(() => {
    // 创建热插拔管理器
    const hotPlug = new HotPlugManager(store, moduleManager, {
      interval: 2000,
      autoRegister: true,
      autoUnregister: true
    });

    // 监听模块变化
    const checkModules = () => {
      const modules = (window as any).__PLUGIN_MODULES__ || {};
      const moduleNames = Object.keys(modules);
      
      if (moduleNames.length !== loadedModules.length) {
        setLoadedModules(moduleNames);
        
        // 注册新模块的插件
        moduleNames.forEach((name) => {
          const declaration = modules[name];
          if (declaration && declaration.plugins) {
            declaration.plugins.forEach((plugin: any) => {
              try {
                store.registerPlugin(plugin.section, plugin.config);
                console.log(`[PluginHost] 已注册插件: ${plugin.config.name} (${name})`);
              } catch (e) {
                console.warn(`[PluginHost] 注册插件失败: ${plugin.config.name}`, e);
              }
            });
          }
        });
      }
      
      setIsDetecting(false);
    };

    // 初始检查
    checkModules();
    
    // 启动热插拔检测
    hotPlug.startDetection();
    
    // 定期检查新模块
    const interval = setInterval(checkModules, 2000);

    return () => {
      clearInterval(interval);
      hotPlug.stopDetection();
    };
  }, [loadedModules]);

  if (isDetecting && loadedModules.length === 0) {
    return (
      <div style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        color: '#7f8c8d'
      }}>
        <div style={{ fontSize: '24px', marginBottom: '16px' }}>⏳</div>
        <div>正在检测插件模块...</div>
        <div style={{ fontSize: '12px', marginTop: '8px' }}>
          等待子模块加载 (window.__PLUGIN_MODULES__)
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'none' }}>
      {/* 隐藏的监控信息 */}
      <div data-loaded-modules={loadedModules.join(',')} />
    </div>
  );
};

export default PluginHost;
