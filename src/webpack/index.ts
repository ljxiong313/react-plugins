/**
 * @fileoverview Webpack 插件独立入口
 * @description 用于构建时循环依赖检测，不包含在主包中
 * @module @spes/react-plugins/webpack
 */

export {
  ReactPluginsWebpackPlugin,
  ReactPluginsWebpackPluginLegacy
} from './plugin';

export type { ReactPluginsWebpackPluginOptions } from './plugin';

// 默认导出主插件
export { ReactPluginsWebpackPlugin as default } from './plugin';
