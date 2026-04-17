/**
 * @fileoverview 插件状态 Hook
 * @description 监听插件状态变化
 * @module hooks/usePluginStatus
 * @author react-plugins
 * @version 0.3.1
 */

import { useState, useEffect } from 'react';
import { usePluginsContext } from './usePlugins';
import { PluginStatus } from '../types';

/**
 * 获取插件状态（包含依赖检查）
 * @param section section 名称
 * @param name 插件名称
 * @returns 插件状态
 */
export function usePluginStatus(
  section: string,
  name: string
): PluginStatus | undefined {
  const { store } = usePluginsContext();
  const [status, setStatus] = useState<PluginStatus | undefined>(() =>
    store.getPluginStatus(section, name)
  );

  useEffect(() => {
    // 初始获取状态
    setStatus(store.getPluginStatus(section, name));

    // 监听插件变化
    const unsubscribe = store.subscribe(() => {
      setStatus(store.getPluginStatus(section, name));
    });

    // 监听插件注册/移除事件
    const unsubscribeRegistered = store.on(
      'plugin:registered',
      (data: { section: string; name: string }) => {
        if (data.section === section) {
          setStatus(store.getPluginStatus(section, name));
        }
      }
    );

    const unsubscribeRemoved = store.on(
      'plugin:removed',
      (data: { section: string; name: string }) => {
        if (data.section === section && data.name === name) {
          setStatus(undefined);
        }
      }
    );

    return () => {
      unsubscribe();
      unsubscribeRegistered();
      unsubscribeRemoved();
    };
  }, [store, section, name]);

  return status;
}

export default usePluginStatus;
