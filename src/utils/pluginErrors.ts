/**
 * 插件基础错误类
 */
export class PluginError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PluginError';
    Object.setPrototypeOf(this, PluginError.prototype);
  }
}

/**
 * 插件依赖错误 - 当依赖的插件不存在时抛出
 */
export class PluginDependencyError extends PluginError {
  public section: string;
  public pluginName: string;
  public missingDependencies: string[];

  constructor(
    section: string,
    pluginName: string,
    missingDependencies: string[]
  ) {
    super(
      `Plugin "${pluginName}" in section "${section}" is missing required dependencies: ${missingDependencies.join(', ')}`
    );
    this.name = 'PluginDependencyError';
    this.section = section;
    this.pluginName = pluginName;
    this.missingDependencies = missingDependencies;
    Object.setPrototypeOf(this, PluginDependencyError.prototype);
  }
}

/**
 * 插件版本错误 - 当依赖的插件版本不兼容时抛出
 */
export class PluginVersionError extends PluginError {
  public section: string;
  public pluginName: string;
  public dependencyName: string;
  public requiredVersion: string;
  public actualVersion: string;

  constructor(
    section: string,
    pluginName: string,
    dependencyName: string,
    requiredVersion: string,
    actualVersion: string
  ) {
    super(
      `Plugin "${pluginName}" in section "${section}" requires "${dependencyName}" version "${requiredVersion}", but found "${actualVersion}"`
    );
    this.name = 'PluginVersionError';
    this.section = section;
    this.pluginName = pluginName;
    this.dependencyName = dependencyName;
    this.requiredVersion = requiredVersion;
    this.actualVersion = actualVersion;
    Object.setPrototypeOf(this, PluginVersionError.prototype);
  }
}

/**
 * 插件循环依赖错误 - 当检测到循环依赖时抛出
 */
export class PluginCircularDependencyError extends PluginError {
  public section: string;
  public pluginName: string;
  public dependencyChain: string[];

  constructor(section: string, pluginName: string, dependencyChain: string[]) {
    super(
      `Circular dependency detected for plugin "${pluginName}" in section "${section}": ${dependencyChain.join(' -> ')}`
    );
    this.name = 'PluginCircularDependencyError';
    this.section = section;
    this.pluginName = pluginName;
    this.dependencyChain = dependencyChain;
    Object.setPrototypeOf(this, PluginCircularDependencyError.prototype);
  }
}

/**
 * 插件未找到错误
 */
export class PluginNotFoundError extends PluginError {
  public section: string;
  public pluginName: string;

  constructor(section: string, pluginName: string) {
    super(`Plugin "${pluginName}" not found in section "${section}"`);
    this.name = 'PluginNotFoundError';
    this.section = section;
    this.pluginName = pluginName;
    Object.setPrototypeOf(this, PluginNotFoundError.prototype);
  }
}

export default {
  PluginError,
  PluginDependencyError,
  PluginVersionError,
  PluginCircularDependencyError,
  PluginNotFoundError
};
