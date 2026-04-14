/**
 * @fileoverview 插件存储类
 * @description 管理插件的注册、获取、移除等操作，集成新架构组件
 * @module utils/store
 * @author react-plugins
 * @version 0.3.1
 */
import { ComponentType, ReactElement } from 'react';
import { PluginStoreType, PluginOption, PluginStatus, PluginEventCallback } from '../types';
import { BasePluginProps } from '../types/strict';
import { EventBus } from './eventBus';
import { DependencyResolver } from '../core/DependencyResolver';
import { PluginLifecycle } from '../core/PluginLifecycle';
import { ModuleManager } from '../core/ModuleManager';
import { PluginState, CircularDependencyReport } from '../types/strict';
export interface RegisterPluginOptions {
    component: ComponentType<BasePluginProps> | ReactElement;
    name: string;
    module: string;
    section: string;
    version?: string;
    displayName?: string;
    description?: string;
    dependencies?: string[];
    auto?: boolean;
    before?: string;
    after?: string;
    lazy?: boolean;
    permissions?: string[];
    roles?: string[];
    placeholder?: ComponentType;
    errorBoundary?: ComponentType<{
        error: Error;
        reset: () => void;
    }>;
    throwOnError?: boolean;
    memoryBudget?: number;
    renderBudget?: number;
    lifecycle?: {
        beforeActivate?: () => boolean | Promise<boolean>;
        onActivate?: () => void | Promise<void>;
        beforeDeactivate?: () => boolean | Promise<boolean>;
        onDeactivate?: () => void | Promise<void>;
        onDestroy?: () => void;
    };
    i18n?: {
        languages: string[];
    };
    tags?: string[];
    debug?: {
        verbose?: boolean;
        performance?: boolean;
    };
}
/**
 * 增强版 PluginStore
 * 集成新架构：模块管理、增量依赖解析、生命周期管理、循环依赖检测
 */
export declare class PluginStore {
    private sections;
    private listeners;
    private eventBus;
    private moduleManager;
    private dependencyResolver;
    private lifecycle;
    private circularDetector;
    private strictPlugins;
    private metrics;
    constructor(options?: {
        moduleManager?: ModuleManager;
        dependencyResolver?: DependencyResolver;
        lifecycle?: PluginLifecycle;
    });
    on(event: string, callback: PluginEventCallback, namespace?: string): () => void;
    once(event: string, callback: PluginEventCallback, namespace?: string): () => void;
    off(event: string, callback: PluginEventCallback): void;
    offNamespace(namespace: string): void;
    emit(event: string, data?: any): void;
    broadcast(section: string, event: string, data?: any): void;
    getEventBus(): EventBus;
    registerModule(config: {
        name: string;
        version: string;
        dependencies?: string[];
    }): void;
    getModule(name: string): import("../types/strict").ModuleConfig | undefined;
    subscribe(listener: (sections: PluginStoreType) => void): () => void;
    registerPlugin(section: string, component: ComponentType<BasePluginProps> | ReactElement, name: string): void;
    registerPlugin(section: string, options: RegisterPluginOptions): void;
    registerPlugin<TDeps extends string = string>(section: string, config: PluginOption): void;
    removePlugin(section: string, name: string): void;
    getPluginsForSection(section: string): Array<ComponentType<BasePluginProps> | ReactElement>;
    getPluginMetadataForSection(section: string): PluginOption[];
    getPluginInfo(section: string, name: string): PluginOption | undefined;
    getStrictPlugin(name: string): PluginOption | undefined;
    getPluginStatus(section: string, name: string): PluginStatus | undefined;
    getPluginState(name: string): PluginState;
    activatePlugin(name: string): Promise<void>;
    deactivatePlugin(name: string): Promise<void>;
    detectCircularDependencies(): CircularDependencyReport;
    getCircularDependencyReport(): {
        cycles: string[][];
        graph: {
            nodes: {
                id: string;
                label: string;
                inCycle: boolean;
            }[];
            edges: {
                from: string;
                to: string;
                inCycle: boolean;
            }[];
        };
        summary: {
            totalPlugins: number;
            pluginsInCycle: number;
            cycleCount: number;
            longestCycle: number;
        };
    };
    getMetrics(): {
        eventBus: {
            emitCount: number;
            listenerCount: number;
            errorCount: number;
            eventTypes: number;
            namespaces: number;
        };
        lifecycle: {
            total: number;
            active: number;
            inactive: number;
            destroyed: number;
            error: number;
            other: number;
        };
        dependencyGraph: {
            nodeCount: number;
            edgeCount: number;
            averageInDegree: number;
            averageOutDegree: number;
        };
        registerCount: number;
        errorCount: number;
        lastCleanup: number;
    };
    cleanup(): void;
    dispose(): void;
    getSections(): string[];
    hasPlugin(section: string, name: string): boolean;
    /**
     * 检查是否为完整的插件配置（包含 section 等必需属性）
     * 用于区分简单配置和完整配置
     */
    private isStrictPluginConfig;
    private sortPluginsByOrder;
    /**
     * 根据 before/after 属性对插件进行排序
     * 使用拓扑排序确保相对位置关系
     */
    private sortPluginsByPosition;
}
export default PluginStore;
