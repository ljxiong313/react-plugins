/**
 * @fileoverview 虚拟化插件 Hook
 * @description 优化大量插件的渲染性能，支持分页和懒加载
 * @module hooks/useVirtualPlugins
 * @author react-plugins
 * @version 0.3.1
 */
import { ReactElement } from 'react';
import { VirtualizationConfig } from '../types/strict';
export interface UseVirtualPluginsOptions extends VirtualizationConfig {
    /** 是否启用虚拟化 */
    enabled?: boolean;
    /** 滚动容器的 ref */
    scrollContainerRef?: React.RefObject<HTMLElement>;
}
export interface VirtualItem {
    /** 插件元素 */
    element: ReactElement;
    /** 插件名称 */
    name: string;
    /** 在列表中的索引 */
    index: number;
    /** 样式（包含位置信息） */
    style: React.CSSProperties;
}
export interface UseVirtualPluginsReturn {
    /** 当前可见的插件项 */
    visibleItems: VirtualItem[];
    /** 容器总高度 */
    totalHeight: number;
    /** 滚动位置 */
    scrollTop: number;
    /** 是否正在滚动 */
    isScrolling: boolean;
    /** 手动滚动到指定位置 */
    scrollToIndex: (index: number, behavior?: ScrollBehavior) => void;
    /** 容器 ref */
    containerRef: React.RefObject<HTMLDivElement>;
}
/**
 * 虚拟化插件 Hook
 * 用于大量插件的虚拟化渲染，只渲染可视区域内的插件
 */
export declare function useVirtualPlugins(section: string, options?: UseVirtualPluginsOptions): UseVirtualPluginsReturn;
/**
 * 分页加载 Hook
 * 用于大量插件的分页加载
 */
export declare function usePaginatedPlugins(section: string, pageSize?: number): {
    plugins: (import("react").ComponentClass<import("../types").BasePluginProps, any> | import("react").FunctionComponent<import("../types").BasePluginProps> | ReactElement<any, string | ((props: any, deprecatedLegacyContext?: any) => ReactElement<any, any> | null) | (new (props: any, deprecatedLegacyContext?: any) => import("react").Component<any, any, any>)>)[];
    allPlugins: (import("react").ComponentClass<import("../types").BasePluginProps, any> | import("react").FunctionComponent<import("../types").BasePluginProps> | ReactElement<any, string | ((props: any, deprecatedLegacyContext?: any) => ReactElement<any, any> | null) | (new (props: any, deprecatedLegacyContext?: any) => import("react").Component<any, any, any>)>)[];
    page: number;
    hasMore: boolean;
    isLoading: boolean;
    loadMore: () => void;
    reset: () => void;
    totalCount: number;
};
/**
 * 懒加载 Hook
 * 用于插件的懒加载
 */
export declare function useLazyPlugins(section: string, options?: {
    rootMargin?: string;
    threshold?: number;
}): {
    plugins: (import("react").ComponentClass<import("../types").BasePluginProps, any> | import("react").FunctionComponent<import("../types").BasePluginProps> | ReactElement<any, string | ((props: any, deprecatedLegacyContext?: any) => ReactElement<any, any> | null) | (new (props: any, deprecatedLegacyContext?: any) => import("react").Component<any, any, any>)>)[];
    registerItem: (index: number, element: HTMLElement | null) => void;
    isVisible: (index: number) => boolean;
    visibleCount: number;
};
export default useVirtualPlugins;
