import { Compiler, Compilation } from 'webpack';
import { CircularDependencyDetector } from '../core/CircularDependencyDetector';
import { CircularDependencyReport } from '../types/strict';

export interface ReactPluginsWebpackPluginOptions {
  /**
   * 是否启用循环依赖检测
   * @default true
   */
  detectCircularDependency?: boolean;
  
  /**
   * 循环依赖检测的阈值
   * 超过此数量的循环依赖将报错
   * @default 0
   */
  circularDependencyThreshold?: number;
  
  /**
   * 是否忽略 node_modules 中的循环依赖
   * @default true
   */
  ignoreNodeModules?: boolean;
  
  /**
   * 自定义忽略模式
   */
  exclude?: RegExp | RegExp[];
  
  /**
   * 是否生成报告文件
   * @default true
   */
  generateReport?: boolean;
  
  /**
   * 报告文件输出路径
   * @default 'plugin-dependency-report.json'
   */
  reportOutputPath?: string;
  
  /**
   * 是否在控制台输出警告
   * @default true
   */
  consoleOutput?: boolean;
  
  /**
   * 检测模式：'error' | 'warn' | 'silent'
   * @default 'warn'
   */
  failOnError?: 'error' | 'warn' | 'silent';
  
  /**
   * 是否生成可视化图表
   * @default false
   */
  generateVisualization?: boolean;
  
  /**
   * 可视化输出目录
   * @default 'plugin-dependency-graphs'
   */
  visualizationOutputDir?: string;
}

/**
 * Webpack 插件 - 用于构建时检测插件循环依赖
 */
export class ReactPluginsWebpackPlugin {
  private options: Required<ReactPluginsWebpackPluginOptions>;
  private detectedCycles: Map<string, CircularDependencyReport> = new Map();

  constructor(options: ReactPluginsWebpackPluginOptions = {}) {
    this.options = {
      detectCircularDependency: options.detectCircularDependency ?? true,
      circularDependencyThreshold: options.circularDependencyThreshold ?? 0,
      ignoreNodeModules: options.ignoreNodeModules ?? true,
      exclude: options.exclude ?? [],
      generateReport: options.generateReport ?? true,
      reportOutputPath: options.reportOutputPath ?? 'plugin-dependency-report.json',
      consoleOutput: options.consoleOutput ?? true,
      failOnError: options.failOnError ?? 'warn',
      generateVisualization: options.generateVisualization ?? false,
      visualizationOutputDir: options.visualizationOutputDir ?? 'plugin-dependency-graphs'
    };
  }

  apply(compiler: Compiler): void {
    const pluginName = 'ReactPluginsWebpackPlugin';

    compiler.hooks.compilation.tap(pluginName, (compilation: Compilation) => {
      // 在优化阶段检测循环依赖
      compilation.hooks.optimizeModules.tap(pluginName, (modules) => {
        if (!this.options.detectCircularDependency) {
          return;
        }

        this.detectCircularDependencies(compilation, modules);
      });
    });

    compiler.hooks.afterCompile.tap(pluginName, (compilation) => {
      if (this.detectedCycles.size > 0) {
        this.outputResults(compilation);
      }
    });

    compiler.hooks.done.tap(pluginName, (_stats) => {
      if (this.options.consoleOutput && this.detectedCycles.size > 0) {
        this.logResults();
      }
    });
  }

  /**
   * 检测循环依赖
   */
  private detectCircularDependencies(
    compilation: Compilation,
    modules: any
  ): void {
    const files: string[] = [];
    const moduleMap: Map<string, any> = new Map();

    // 收集所有模块
    for (const module of modules) {
      const resource = module.resource;
      
      if (!resource) continue;
      
      // 忽略 node_modules
      if (this.options.ignoreNodeModules && resource.includes('node_modules')) {
        continue;
      }

      // 应用排除规则
      if (this.shouldExclude(resource)) {
        continue;
      }

      files.push(resource);
      moduleMap.set(resource, module);
    }

    // 使用 CircularDependencyDetector 检测
    const detector = new CircularDependencyDetector();
    
    // 构建模块依赖图
    for (const [file, module] of moduleMap) {
      const dependencies: string[] = [];
      
      // 收集模块的依赖
      if (module.dependencies) {
        for (const dep of module.dependencies) {
          const depModule = dep.module;
          if (depModule && depModule.resource) {
            dependencies.push(depModule.resource);
          }
        }
      }

      // 添加到检测器
      detector.addPlugin({
        metadata: {
          name: file,
          version: '1.0.0'
        },
        component: () => null,
        dependencies
      } as any);
    }

    // 检测循环
    const report = detector.detectAtRuntime();
    
    if (report.hasCircular) {
      this.detectedCycles.set(compilation.hash || 'unknown', report);
    }
  }

  /**
   * 输出结果
   */
  private outputResults(compilation: Compilation): void {
    // 生成报告
    if (this.options.generateReport) {
      this.generateReport(compilation);
    }

    // 生成可视化
    if (this.options.generateVisualization) {
      this.generateVisualization(compilation);
    }

    // 根据配置决定是否报错
    const totalCycles = Array.from(this.detectedCycles.values())
      .reduce((sum, report) => sum + report.cycles.length, 0);

    if (totalCycles > this.options.circularDependencyThreshold) {
      const message = `检测到 ${totalCycles} 个循环依赖，超过阈值 ${this.options.circularDependencyThreshold}`;
      
      if (this.options.failOnError === 'error') {
        compilation.errors.push(new Error(message) as any);
      } else if (this.options.failOnError === 'warn') {
        compilation.warnings.push(message as any);
      }
    }
  }

  /**
   * 生成报告文件
   */
  private generateReport(compilation: Compilation): void {
    const reports = Array.from(this.detectedCycles.entries()).map(
      ([hash, report]) => ({
        compilationHash: hash,
        timestamp: new Date().toISOString(),
        ...report
      })
    );

    const reportContent = JSON.stringify(reports, null, 2);
    
    // 使用 webpack 的 assets 添加报告文件
    compilation.assets[this.options.reportOutputPath] = {
      source: () => reportContent,
      size: () => reportContent.length
    } as any;
  }

  /**
   * 生成可视化图表
   */
  private generateVisualization(compilation: Compilation): void {
    // 生成 Mermaid 图表
    for (const [hash, report] of this.detectedCycles) {
      if (report.cycles.length === 0) continue;

      const detector = new CircularDependencyDetector();
      
      // 重建依赖图
      for (const cycle of report.cycles) {
        for (let i = 0; i < cycle.length - 1; i++) {
          detector.addPlugin({
            metadata: { name: cycle[i], version: '1.0.0' },
            component: () => null,
            dependencies: [cycle[i + 1]]
          } as any);
        }
      }

      const mermaidDiagram = detector.generateMermaidDiagram();
      const dotGraph = detector.generateDotGraph();

      // 添加 Mermaid 文件
      const mermaidPath = `${this.options.visualizationOutputDir}/dependency-graph-${hash.slice(0, 8)}.mmd`;
      compilation.assets[mermaidPath] = {
        source: () => mermaidDiagram,
        size: () => mermaidDiagram.length
      } as any;

      // 添加 DOT 文件
      const dotPath = `${this.options.visualizationOutputDir}/dependency-graph-${hash.slice(0, 8)}.dot`;
      compilation.assets[dotPath] = {
        source: () => dotGraph,
        size: () => dotGraph.length
      } as any;
    }
  }

  /**
   * 在控制台输出结果
   */
  private logResults(): void {
    console.log('\n' + '='.repeat(60));
    console.log('React Plugins 循环依赖检测报告');
    console.log('='.repeat(60));

    let totalCycles = 0;

    for (const [hash, report] of this.detectedCycles) {
      console.log(`\n编译哈希: ${hash.slice(0, 8)}`);
      console.log(`严重程度: ${report.severity}`);
      console.log(`受影响插件数: ${report.affectedPlugins}`);
      console.log(`循环依赖数: ${report.cycles.length}`);

      if (report.cycles.length > 0) {
        console.log('\n循环依赖链:');
        report.cycles.forEach((cycle, index) => {
          console.log(`  ${index + 1}. ${cycle.join(' -> ')}`);
        });
      }

      totalCycles += report.cycles.length;
    }

    console.log('\n' + '-'.repeat(60));
    console.log(`总计: ${totalCycles} 个循环依赖`);
    console.log('='.repeat(60) + '\n');
  }

  /**
   * 检查是否应该排除该文件
   */
  private shouldExclude(file: string): boolean {
    const excludes = Array.isArray(this.options.exclude)
      ? this.options.exclude
      : [this.options.exclude];

    return excludes.some(pattern => pattern.test(file));
  }
}

/**
 * 简化的 Webpack 插件（用于旧版本 webpack）
 */
export class ReactPluginsWebpackPluginLegacy {
  constructor(_options: ReactPluginsWebpackPluginOptions = {}) {
    // 简化的实现，仅用于旧版本 webpack 的兼容性
  }

  apply(compiler: any): void {
    compiler.plugin('compilation', (compilation: any) => {
      compilation.plugin('optimize-modules', (modules: any[]) => {
        // 简化的检测逻辑
        console.log('React Plugins: 检测到', modules.length, '个模块');
      });
    });
  }
}

export default ReactPluginsWebpackPlugin;
