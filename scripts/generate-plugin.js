#!/usr/bin/env node

/**
 * React Plugins 模块生成器
 * 自动生成符合规范的独立插件模块
 * 
 * 使用方法:
 * node generate-plugin.js --name=billing-module --component=BillingWidget --section=sidebar
 */

const fs = require('fs');
const path = require('path');

// 解析命令行参数
function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    name: '',
    component: '',
    section: 'sidebar',
    version: '1.0.0',
    description: '',
    dependencies: '[]',
    pluginDependencies: '[]',
    priority: '10',
    lazy: 'false',
    scope: ''
  };

  args.forEach(arg => {
    const [key, value] = arg.split('=');
    const cleanKey = key.replace(/^--/, '');
    if (config.hasOwnProperty(cleanKey)) {
      config[cleanKey] = value;
    }
  });

  return config;
}

// 转换命名
function toPascalCase(str) {
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

function toCamelCase(str) {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

// 模板替换
function replaceTemplate(template, config) {
  let result = template;
  Object.keys(config).forEach(key => {
    const regex = new RegExp(`{${key}}`, 'g');
    result = result.replace(regex, config[key]);
  });
  return result;
}

// 生成目录结构
function generateModule(config) {
  const moduleDir = path.join(process.cwd(), config.name);
  
  // 创建目录
  const dirs = [
    moduleDir,
    path.join(moduleDir, 'src'),
    path.join(moduleDir, 'src/components'),
    path.join(moduleDir, 'src/hooks')
  ];
  
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`✓ 创建目录: ${dir}`);
    }
  });

  // 生成文件
  const files = [
    { path: 'src/index.ts', content: generateIndexTs(config) },
    { path: 'src/types.ts', content: generateTypesTs(config) },
    { path: 'src/components/index.ts', content: generateComponentsIndexTs(config) },
    { path: `src/components/${config.component}.tsx`, content: generateComponentTsx(config) },
    { path: 'package.json', content: generatePackageJson(config) },
    { path: 'tsconfig.json', content: generateTsConfigJson() },
    { path: 'webpack.config.js', content: generateWebpackConfig(config) },
    { path: 'README.md', content: generateReadmeMd(config) }
  ];

  files.forEach(file => {
    const filePath = path.join(moduleDir, file.path);
    fs.writeFileSync(filePath, file.content);
    console.log(`✓ 创建文件: ${filePath}`);
  });

  console.log(`\n✅ 模块 ${config.name} 生成成功！`);
  console.log(`\n下一步:`);
  console.log(`  cd ${config.name}`);
  console.log(`  npm install`);
  console.log(`  npm run build`);
}

// 生成 src/index.ts
function generateIndexTs(config) {
  return `/**
 * ${config.name} - ${config.description || '插件模块'}
 * @version ${config.version}
 */

import { StrictPluginConfig } from 'react-plugins';
import { ${config.component} } from './components';
import { ${toPascalCase(config.name)}Props } from './types';

const ${toPascalCase(config.name)}Declaration = {
  version: '${config.version}',
  dependencies: ${config.dependencies},
  plugins: [
    {
      section: '${config.section}',
      config: {
        component: ${config.component},
        metadata: {
          name: '${config.name.replace('-module', '-widget')}',
          version: '${config.version}',
          module: '${config.name}',
          description: '${config.description || ''}'
        },
        priority: ${config.priority},
        dependencies: ${config.pluginDependencies},
        lazy: ${config.lazy}
      } as StrictPluginConfig
    }
  ]
};

// 自动注册到 Base
function registerToBase() {
  if (typeof window !== 'undefined') {
    (window as any).__PLUGIN_MODULES__ = {
      ...(window as any).__PLUGIN_MODULES__,
      '${config.name}': ${toPascalCase(config.name)}Declaration
    };
    console.log('[${toPascalCase(config.name)}] 已向 Base 注册');
  }
}

// 页面加载时自动注册
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerToBase);
  } else {
    registerToBase();
  }
}

// 支持手动注册
export function manualRegister() {
  registerToBase();
}

// 支持注销
export function unregister() {
  if (typeof window !== 'undefined') {
    const modules = (window as any).__PLUGIN_MODULES__;
    if (modules?.['${config.name}']) {
      delete modules['${config.name}'];
    }
    console.log('[${toPascalCase(config.name)}] 已从 Base 注销');
  }
}

export { ${config.component} } from './components';
export type { ${toPascalCase(config.name)}Props } from './types';
export default ${toPascalCase(config.name)}Declaration;
`;
}

// 生成 src/types.ts
function generateTypesTs(config) {
  return `import { BasePluginProps } from 'react-plugins';

/**
 * ${config.name} 插件属性
 */
export interface ${toPascalCase(config.name)}Props extends BasePluginProps {
  // 自定义属性
  // 例如：
  // data?: any;
  // onAction?: (data: any) => void;
}

/**
 * ${config.name} 配置
 */
export interface ${toPascalCase(config.name)}Config {
  // 配置项
}
`;
}

// 生成 src/components/index.ts
function generateComponentsIndexTs(config) {
  return `export { ${config.component} } from './${config.component}';
export type { ${config.component}Props } from './${config.component}';
`;
}

// 生成组件文件
function generateComponentTsx(config) {
  return `import React from 'react';
import { BasePluginProps } from 'react-plugins';

export interface ${config.component}Props extends BasePluginProps {
  // 自定义属性
}

/**
 * ${config.component} 组件
 */
export function ${config.component}({
  pluginId,
  pluginName,
  pluginVersion,
  module
}: ${config.component}Props) {
  return (
    <div 
      id={pluginId} 
      data-plugin={pluginName}
      data-version={pluginVersion}
      data-module={module}
      style={{ padding: '16px' }}
    >
      <h3>${config.component}</h3>
      <p>模块: ${config.name}</p>
      <p>版本: {pluginVersion}</p>
    </div>
  );
}

export default ${config.component};
`;
}

// 生成 package.json
function generatePackageJson(config) {
  const name = config.scope 
    ? `@${config.scope}/${config.name}` 
    : config.name;
  
  return JSON.stringify({
    name: name,
    version: config.version,
    description: config.description || `${config.name} 插件模块`,
    main: `dist/${config.name}.js`,
    types: 'dist/index.d.ts',
    scripts: {
      build: 'webpack --mode=production',
      dev: 'webpack --mode=development --watch',
      clean: 'rm -rf dist'
    },
    peerDependencies: {
      react: '^16.8.0',
      'react-dom': '^16.8.0',
      'react-plugins': '^0.3.0'
    },
    devDependencies: {
      '@types/react': '^16.9.0',
      '@types/react-dom': '^16.9.0',
      typescript: '^4.0.0',
      webpack: '^5.0.0',
      'ts-loader': '^8.0.0',
      'webpack-cli': '^4.0.0'
    }
  }, null, 2);
}

// 生成 tsconfig.json
function generateTsConfigJson() {
  return JSON.stringify({
    compilerOptions: {
      target: 'ES2015',
      lib: ['ES2015', 'DOM'],
      module: 'ESNext',
      moduleResolution: 'node',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      declaration: true,
      declarationDir: 'dist',
      outDir: 'dist',
      jsx: 'react'
    },
    include: ['src/**/*'],
    exclude: ['node_modules', 'dist']
  }, null, 2);
}

// 生成 webpack.config.js
function generateWebpackConfig(config) {
  return `const path = require('path');

module.exports = {
  entry: './src/index.ts',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '${config.name}.js',
    library: {
      name: '${toPascalCase(config.name)}',
      type: 'umd'
    },
    globalObject: 'this'
  },
  externals: {
    'react': 'React',
    'react-dom': 'ReactDOM',
    'react-plugins': 'ReactPlugins'
  },
  module: {
    rules: [
      {
        test: /\\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/
      }
    ]
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js']
  }
};
`;
}

// 生成 README.md
function generateReadmeMd(config) {
  return `# ${config.name}

${config.description || `${config.name} 插件模块`}

## 版本

${config.version}

## 安装

\`\`\`bash
npm install
npm run build
\`\`\`

## 使用

### 作为独立插件

构建后的文件位于 \`dist/${config.name}.js\`，可直接通过 script 标签引入：

\`\`\`html
<script src="/plugins/${config.name}.js"></script>
\`\`\`

### 在 Base 项目中

自动注册到 \`${config.section}\` section。

### 手动注册

\`\`\`typescript
import { manualRegister, unregister } from '${config.name}';

// 手动注册
manualRegister();

// 注销
unregister();
\`\`\`

## 组件

### ${config.component}

\`\`\`typescript
import { ${config.component} } from '${config.name}';

// 使用
<${config.component} 
  pluginId="unique-id"
  pluginName="${config.name}"
  pluginVersion="${config.version}"
/>
\`\`\`

## 依赖

- ${config.dependencies !== '[]' ? JSON.parse(config.dependencies).join('\n- ') : '无'}

## 配置

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| priority | number | ${config.priority} | 渲染优先级 |
| lazy | boolean | ${config.lazy} | 是否懒加载 |

## 开发

\`\`\`bash
# 开发模式（监听文件变化）
npm run dev

# 生产构建
npm run build

# 清理构建产物
npm run clean
\`\`\`
`;
}

// 主函数
function main() {
  const config = parseArgs();
  
  // 验证必需参数
  if (!config.name) {
    console.error('❌ 错误: 请提供模块名称 (--name=module-name)');
    console.log('\n使用示例:');
    console.log('  node generate-plugin.js --name=billing-module --component=BillingWidget --section=sidebar');
    process.exit(1);
  }
  
  if (!config.component) {
    config.component = toPascalCase(config.name.replace('-module', '')) + 'Widget';
  }
  
  if (!config.description) {
    config.description = `${config.name} 插件模块`;
  }
  
  console.log('🚀 开始生成插件模块...\n');
  console.log('配置:');
  console.log(`  名称: ${config.name}`);
  console.log(`  组件: ${config.component}`);
  console.log(`  Section: ${config.section}`);
  console.log(`  版本: ${config.version}`);
  console.log(`  优先级: ${config.priority}`);
  console.log(`  懒加载: ${config.lazy}\n`);
  
  generateModule(config);
}

main();
