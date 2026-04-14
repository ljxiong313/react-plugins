/**
 * @fileoverview 插件状态 Hook
 * @description 监听插件状态变化
 * @module hooks/usePluginStatus
 * @author react-plugins
 * @version 0.3.1
 */
import { PluginStatus } from '../types';
/**
 * 获取插件状态（包含依赖检查）
 * @param section section 名称
 * @param name 插件名称
 * @returns 插件状态
 */
export declare function usePluginStatus(section: string, name: string): PluginStatus | undefined;
export default usePluginStatus;
