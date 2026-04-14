/**
 * @fileoverview 插件事件 Hook
 * @description 订阅和监听插件系统事件
 * @module hooks/usePluginEvent
 * @author react-plugins
 * @version 0.3.1
 */
import { PluginEventCallback } from '../types';
/**
 * 监听插件事件
 * @param event 事件名称
 * @param callback 事件回调
 */
export declare function usePluginEvent(event: string, callback: PluginEventCallback): void;
/**
 * 监听指定 section 的插件事件
 * @param event 事件名称
 * @param section section 名称
 * @param callback 事件回调
 */
export declare function usePluginEvent(event: string, section: string, callback: PluginEventCallback): void;
export default usePluginEvent;
