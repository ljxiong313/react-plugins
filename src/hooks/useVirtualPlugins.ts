/**
 * @fileoverview 虚拟化插件 Hook
 * @description 优化大量插件的渲染性能，支持分页和懒加载
 * @module hooks/useVirtualPlugins
 * @author react-plugins
 * @version 0.3.1
 */

import { useState, useEffect, useRef, useCallback, useMemo, ReactElement } from 'react';
import { usePluginsContext } from './usePlugins';
import { VirtualizationConfig } from '../types/strict';
import { VIRTUALIZATION_DEFAULTS } from '../utils/const';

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
export function useVirtualPlugins(
  section: string,
  options: UseVirtualPluginsOptions = { itemHeight: VIRTUALIZATION_DEFAULTS.ITEM_HEIGHT }
): UseVirtualPluginsReturn {
  const { store } = usePluginsContext();
  const {
    itemHeight,
    overscan = 5,
    containerHeight = 400,
    dynamicHeight = false,
    estimatedHeight = itemHeight,
    enabled = true,
    scrollContainerRef
  } = options;

  // 容器 ref
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 滚动位置
  const [scrollTop, setScrollTop] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  
  // 用于防抖的 timer
  const scrollTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // 获取所有插件
  const plugins = useMemo(() => {
    return store.getPluginsForSection(section);
  }, [store, section]);

  // 计算总高度
  const totalHeight = useMemo(() => {
    if (!enabled) return 0;
    return plugins.length * (dynamicHeight ? estimatedHeight : itemHeight);
  }, [plugins.length, itemHeight, dynamicHeight, estimatedHeight, enabled]);

  // 计算可见范围
  const visibleRange = useMemo(() => {
    if (!enabled) {
      return { start: 0, end: plugins.length };
    }

    const start = Math.floor(scrollTop / itemHeight);
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    
    // 添加 overscan
    const startIndex = Math.max(0, start - overscan);
    const endIndex = Math.min(plugins.length, start + visibleCount + overscan);

    return { start: startIndex, end: endIndex };
  }, [scrollTop, itemHeight, containerHeight, overscan, plugins.length, enabled]);

  // 生成可见项
  const visibleItems = useMemo(() => {
    const items: VirtualItem[] = [];
    
    for (let i = visibleRange.start; i < visibleRange.end; i++) {
      const plugin = plugins[i];
      if (!plugin) continue;

      const top = i * itemHeight;
      
      items.push({
        element: plugin as ReactElement,
        name: `plugin-${section}-${i}`,
        index: i,
        style: {
          position: 'absolute',
          top: `${top}px`,
          left: 0,
          right: 0,
          height: dynamicHeight ? 'auto' : `${itemHeight}px`,
          minHeight: `${itemHeight}px`
        }
      });
    }

    return items;
  }, [visibleRange, plugins, itemHeight, dynamicHeight, section]);

  // 处理滚动事件
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef?.current || containerRef.current;
    if (!container) return;

    setScrollTop(container.scrollTop);
    setIsScrolling(true);

    // 防抖：停止滚动后更新状态
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
    }

    scrollTimerRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, VIRTUALIZATION_DEFAULTS.DEBOUNCE_DELAY);
  }, [scrollContainerRef]);

  // 滚动到指定索引
  const scrollToIndex = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    const container = scrollContainerRef?.current || containerRef.current;
    if (!container) return;

    const targetScrollTop = index * itemHeight;
    container.scrollTo({
      top: targetScrollTop,
      behavior
    });
  }, [itemHeight, scrollContainerRef]);

  // 监听滚动
  useEffect(() => {
    const container = scrollContainerRef?.current || containerRef.current;
    if (!container || !enabled) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    
    // 初始计算
    handleScroll();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
    };
  }, [handleScroll, scrollContainerRef, enabled]);

  // 监听插件变化
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      // 插件变化时重新计算
      handleScroll();
    });

    return () => {
      unsubscribe();
    };
  }, [store, handleScroll]);

  // 如果禁用虚拟化，返回所有插件
  const finalVisibleItems = useMemo(() => {
    if (enabled) {
      return visibleItems;
    }

    // 非虚拟化模式：返回所有插件
    return plugins.map((plugin, index) => ({
      element: plugin as ReactElement,
      name: `plugin-${section}-${index}`,
      index,
      style: {}
    }));
  }, [enabled, visibleItems, plugins, section]);

  return {
    visibleItems: finalVisibleItems,
    totalHeight,
    scrollTop,
    isScrolling,
    scrollToIndex,
    containerRef
  };
}

/**
 * 分页加载 Hook
 * 用于大量插件的分页加载
 */
export function usePaginatedPlugins(
  section: string,
  pageSize: number = 20
) {
  const { store } = usePluginsContext();
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const plugins = useMemo(() => {
    return store.getPluginsForSection(section);
  }, [store, section]);

  const paginatedPlugins = useMemo(() => {
    return plugins.slice(0, page * pageSize);
  }, [plugins, page, pageSize]);

  const hasMore = paginatedPlugins.length < plugins.length;

  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    
    // 模拟异步加载
    setTimeout(() => {
      setPage(p => p + 1);
      setIsLoading(false);
    }, 100);
  }, [isLoading, hasMore]);

  const reset = useCallback(() => {
    setPage(1);
    setIsLoading(false);
  }, []);

  return {
    plugins: paginatedPlugins,
    allPlugins: plugins,
    page,
    hasMore,
    isLoading,
    loadMore,
    reset,
    totalCount: plugins.length
  };
}

/**
 * 懒加载 Hook
 * 用于插件的懒加载
 */
export function useLazyPlugins(
  section: string,
  options: {
    rootMargin?: string;
    threshold?: number;
  } = {}
) {
  const { store } = usePluginsContext();
  const { rootMargin = VIRTUALIZATION_DEFAULTS.ROOT_MARGIN, threshold = VIRTUALIZATION_DEFAULTS.THRESHOLD } = options;

  const plugins = useMemo(() => {
    return store.getPluginsForSection(section);
  }, [store, section]);

  const [visibleSet, setVisibleSet] = useState<Set<number>>(new Set());
  const observerRef = useRef<IntersectionObserver | null>(null);
  const itemRefs = useRef<Map<number, HTMLElement>>(new Map());

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          const index = Number(entry.target.getAttribute('data-index'));
          
          setVisibleSet(prev => {
            const newSet = new Set(prev);
            if (entry.isIntersecting) {
              newSet.add(index);
            } else {
              // 可选：离开视口时移除
              // newSet.delete(index);
            }
            return newSet;
          });
        });
      },
      { rootMargin, threshold }
    );

    return () => {
      observerRef.current?.disconnect();
    };
  }, [rootMargin, threshold]);

  const registerItem = useCallback((index: number, element: HTMLElement | null) => {
    if (!element) {
      // 卸载时取消观察
      const prevElement = itemRefs.current.get(index);
      if (prevElement) {
        observerRef.current?.unobserve(prevElement);
        itemRefs.current.delete(index);
      }
      return;
    }

    element.setAttribute('data-index', String(index));
    itemRefs.current.set(index, element);
    observerRef.current?.observe(element);
  }, []);

  const isVisible = useCallback((index: number) => {
    return visibleSet.has(index);
  }, [visibleSet]);

  return {
    plugins,
    registerItem,
    isVisible,
    visibleCount: visibleSet.size
  };
}

export default useVirtualPlugins;
