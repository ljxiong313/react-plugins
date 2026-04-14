/**
 * @fileoverview usePlugins.tsx
 * @description
 * @module hooks/usePlugins
 * @author react-plugins
 * @version 0.3.1
 */
/// <reference types="react" />
import PluginStore from '../utils/store';
export interface UsePluginsContextReturn {
    store: PluginStore;
}
/**
 * 获取 PluginStore 上下文
 */
export declare const usePluginsContext: () => UsePluginsContextReturn;
declare const usePlugins: (section: string) => Array<JSX.Element>;
export default usePlugins;
