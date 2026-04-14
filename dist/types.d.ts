/**
 * @fileoverview React Plugins 核心类型定义
 * @description 定义插件系统的基础类型、事件回调、依赖状态等
 */
import { ComponentType, ReactElement } from 'react';
/**
 * 基础插件属性接口
 * 所有插件组件都应该实现这个接口
 */
export interface BasePluginProps {
    /** 插件唯一标识 */
    pluginId: string;
    /** 插件名称 */
    pluginName: string;
    /** 插件版本 */
    pluginVersion?: string;
    /** 所属模块 */
    module?: string;
}
/**
 * 插件配置选项（统一版本）
 * @description 描述一个插件的完整配置选项，适用于所有场景
 *
 * ========== 核心属性 ==========
 * @property {ComponentType | ReactElement} component - 插件组件（可以是 React 组件或 React 元素）
 * @property {string} [name] - 插件唯一标识名称
 *
 * ========== 必需属性（超大型项目推荐） ==========
 * @property {string} [module] - 所属模块/命名空间
 * @property {string} [section] - 渲染区域
 *
 * ========== 推荐属性 ==========
 * @property {string} [version] - 插件版本号（遵循语义化版本规范）
 * @property {string} [displayName] - 显示名称（用于UI展示）
 * @property {string} [description] - 插件描述
 * @property {string[]} [dependencies] - 必需的依赖插件列表（支持版本约束，如 "plugin-name@^1.0.0"）
 * @property {boolean} [auto] - 是否自动加载，true为自动加载，false或不填为按需加载（懒加载）
 * @property {string} [before] - 在此插件之前渲染（相对位置控制）
 * @property {string} [after] - 在此插件之后渲染（相对位置控制）
 *
 * ========== 完整属性 ==========
 * @property {boolean} [lazy] - 是否懒加载
 * @property {Object} [lazyConfig] - 懒加载配置
 * @property {string[]} [permissions] - 所需权限列表
 * @property {string[]} [roles] - 所需角色
 * @property {ComponentType} [placeholder] - 占位符组件（懒加载时显示）
 * @property {ComponentType} [errorBoundary] - 错误边界组件
 * @property {boolean} [throwOnError] - 错误时是否抛出异常
 * @property {number} [memoryBudget] - 内存预算（MB）
 * @property {number} [renderBudget] - 渲染性能预算（ms）
 * @property {Object} [lifecycle] - 生命周期钩子
 * @property {Object} [i18n] - 国际化配置
 * @property {string[]} [tags] - 分类标签
 * @property {Object} [debug] - 调试配置
 * @property {Object} [author] - 作者信息
 * @property {string} [createdAt] - 创建时间
 * @property {string} [updatedAt] - 最后更新时间
 *
 * @example
 * // 基础用法
 * const basicPlugin: PluginOption = {
 *   component: MyWidget,
 *   name: 'my-widget'
 * }
 *
 * // 超大型项目完整配置
 * const enterprisePlugin: PluginOption = {
 *   component: MyWidget,
 *   name: 'my-widget',
 *   module: 'user',
 *   section: 'sidebar',
 *   version: '1.0.0',
 *   displayName: '我的组件',
 *   description: '这是一个示例组件',
 *   dependencies: ['user-profile@^1.0.0'],
 *   auto: true,
 *   after: 'navigation-widget',
 *   permissions: ['user:read'],
 *   memoryBudget: 50,
 *   lifecycle: {
 *     onActivate: () => console.log('activated')
 *   }
 * }
 */
export interface PluginOption {
    /** 插件组件 */
    component: ComponentType<BasePluginProps> | ReactElement;
    /** 插件唯一标识名称 */
    name?: string;
    /** 所属模块/命名空间 */
    module?: string;
    /** 渲染区域 */
    section?: string;
    /** 插件版本号 */
    version?: string;
    /** 显示名称（用于UI展示） */
    displayName?: string;
    /** 插件描述 */
    description?: string;
    /** 必需的依赖插件列表 */
    dependencies?: string[];
    /** 可选的依赖插件列表 */
    optionalDependencies?: string[];
    /** 是否自动加载 */
    auto?: boolean;
    /** 在此插件之前渲染 */
    before?: string;
    /** 在此插件之后渲染 */
    after?: string;
    /** 是否懒加载 */
    lazy?: boolean;
    /** 懒加载配置 */
    lazyConfig?: {
        /** 预加载策略 */
        preload?: 'immediate' | 'lazy' | 'idle' | 'visible';
        /** 加载超时时间（毫秒） */
        timeout?: number;
    };
    /** 所需权限列表 */
    permissions?: string[];
    /** 所需角色 */
    roles?: string[];
    /** 占位符组件（懒加载时显示） */
    placeholder?: ComponentType;
    /** 错误边界组件 */
    errorBoundary?: ComponentType<{
        error: Error;
        reset: () => void;
    }>;
    /** 错误时是否抛出异常 */
    throwOnError?: boolean;
    /** 内存预算（MB） */
    memoryBudget?: number;
    /** 渲染性能预算（ms） */
    renderBudget?: number;
    /** 生命周期钩子 */
    lifecycle?: {
        beforeActivate?: () => boolean | Promise<boolean>;
        onActivate?: () => void | Promise<void>;
        beforeDeactivate?: () => boolean | Promise<boolean>;
        onDeactivate?: () => void | Promise<void>;
        onDestroy?: () => void;
    };
    /** 国际化配置 */
    i18n?: {
        languages: string[];
    };
    /** 分类标签 */
    tags?: string[];
    /** 调试配置 */
    debug?: {
        verbose?: boolean;
        performance?: boolean;
    };
    /** 作者信息 */
    author?: {
        name: string;
        email?: string;
        organization?: string;
    };
    /** 创建时间 */
    createdAt?: string;
    /** 最后更新时间 */
    updatedAt?: string;
}
/**
 * 插件存储类型
 * @description 以 section 为键存储插件列表的对象结构
 * @property {PluginOption[]} [section] - 每个 section 下的插件数组
 * @example
 * const store: PluginStoreType = {
 *   sidebar: [plugin1, plugin2],
 *   dashboard: [plugin3]
 * }
 */
export declare type PluginStoreType = {
    [key: string]: PluginOption[];
};
/**
 * 插件事件回调类型
 * @description 插件系统事件订阅的回调函数签名
 * @param {any} data - 事件携带的数据，具体类型取决于事件类型
 * @example
 * const callback: PluginEventCallback = (data) => {
 *   console.log('Event received:', data);
 * };
 */
export declare type PluginEventCallback = (data: any) => void;
/**
 * 插件依赖状态
 * @description 描述插件依赖的满足情况
 * @property {boolean} satisfied - 所有必需依赖是否都已满足
 * @property {string[]} missing - 缺失的必需依赖列表
 * @property {string[]} optionalMissing - 缺失的可选依赖列表
 * @property {boolean} [circular] - 是否存在循环依赖
 * @example
 * const status: PluginDependencyStatus = {
 *   satisfied: false,
 *   missing: ['user-profile'],
 *   optionalMissing: ['analytics'],
 *   circular: false
 * }
 */
export declare type PluginDependencyStatus = {
    satisfied: boolean;
    missing: string[];
    optionalMissing: string[];
    circular?: boolean;
};
/**
 * 插件状态
 * @description 插件的完整状态信息
 * @property {boolean} loaded - 插件是否已加载
 * @property {string} [version] - 当前加载的版本
 * @property {PluginDependencyStatus} dependencies - 依赖状态详情
 * @example
 * const status: PluginStatus = {
 *   loaded: true,
 *   version: '1.0.0',
 *   dependencies: { satisfied: true, missing: [], optionalMissing: [] }
 * }
 */
export declare type PluginStatus = {
    loaded: boolean;
    version?: string;
    dependencies: PluginDependencyStatus;
};
