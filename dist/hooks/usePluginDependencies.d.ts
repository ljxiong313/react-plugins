/**
 * @fileoverview 插件依赖 Hook
 * @description 获取插件依赖信息和状态
 * @module hooks/usePluginDependencies
 * @author react-plugins
 * @version 0.3.1
 */
export interface UsePluginDependenciesReturn {
    /** 依赖是否全部满足 */
    satisfied: boolean;
    /** 缺失的必需依赖 */
    missing: string[];
    /** 缺失的可选依赖 */
    optionalMissing: string[];
    /** 版本不匹配的依赖 */
    versionMismatches: Array<{
        dep: string;
        required: string;
        actual: string;
    }>;
    /** 是否存在循环依赖 */
    hasCircularDependency: boolean;
    /** 循环依赖链 */
    circularChain?: string[];
}
/**
 * 获取插件依赖状态
 * @param section section 名称
 * @param name 插件名称
 * @returns 依赖状态详情
 */
export declare function usePluginDependencies(section: string, name: string): UsePluginDependenciesReturn | undefined;
export default usePluginDependencies;
