/**
 * @fileoverview 插件事件 Hook
 * @description 订阅和监听插件系统事件
 * @module hooks/usePluginEvent
 * @author react-plugins
 * @version 0.3.1
 */

import { useEffect, useRef } from 'react';
import { usePluginsContext } from './usePlugins';
import { PluginEventCallback } from '../types';

/**
 * 监听插件事件
 * @param event 事件名称
 * @param callback 事件回调
 */
export function usePluginEvent(
  event: string,
  callback: PluginEventCallback
): void;

/**
 * 监听指定 section 的插件事件
 * @param event 事件名称
 * @param section section 名称
 * @param callback 事件回调
 */
export function usePluginEvent(
  event: string,
  section: string,
  callback: PluginEventCallback
): void;

export function usePluginEvent(
  event: string,
  sectionOrCallback: string | PluginEventCallback,
  callback?: PluginEventCallback
): void {
  const { store } = usePluginsContext();
  const callbackRef = useRef<PluginEventCallback>();

  // 处理重载参数
  let actualEvent = event;
  let actualCallback: PluginEventCallback | undefined;

  if (typeof sectionOrCallback === 'string' && callback) {
    // usePluginEvent(event, section, callback)
    actualEvent = `section:${sectionOrCallback}:${event}`;
    actualCallback = callback;
  } else if (typeof sectionOrCallback === 'function') {
    // usePluginEvent(event, callback)
    actualCallback = sectionOrCallback;
  }

  // 保持回调引用最新
  useEffect(() => {
    callbackRef.current = actualCallback;
  });

  useEffect(() => {
    if (!actualCallback) return;

    // 使用 ref 包装回调，避免每次渲染都重新订阅
    const wrappedCallback = (data: any) => {
      callbackRef.current?.(data);
    };

    const unsubscribe = store.on(actualEvent, wrappedCallback);

    return () => {
      unsubscribe();
    };
  }, [store, actualEvent]);
}

export default usePluginEvent;
