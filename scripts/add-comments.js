#!/usr/bin/env node

/**
 * 代码注释批量添加工具
 * 为 src 目录下的所有 TypeScript 文件添加标准化注释
 */

const fs = require('fs');
const path = require('path');

// 文件头注释模板
const FILE_HEADER_COMMENT = `/**
 * @fileoverview {description}
 * @description {detailDescription}
 * @module {moduleName}
 * @author react-plugins
 * @version 0.3.1
 */

`;

// 需要处理的目录
const TARGET_DIRS = [
  'src/core',
  'src/utils',
  'src/hooks',
  'src/components',
  'src/types'
];

// 获取文件描述
function getFileDescription(filePath) {
  const fileName = path.basename(filePath, '.ts');
  const descriptions = {
    // Core files
    'HotPlugManager': {
      desc: '热插拔管理器',
      detail: '支持动态检测、加载、卸载子模块插件，实现 Base + 子模块架构'
    },
    'RemotePluginLoader': {
      desc: '远程插件加载器',
      detail: '支持从 HTTP 端点动态加载插件，适用于 Nginx 部署场景'
    },
    'ModuleManager': {
      desc: '模块管理器',
      detail: '管理多个业务模块的注册、依赖解析和生命周期，支持拓扑排序'
    },
    'DependencyResolver': {
      desc: '依赖解析器',
      detail: '增量依赖解析，支持 O(1) 添加和缓存查询，优化超大型项目性能'
    },
    'PluginLifecycle': {
      desc: '生命周期管理器',
      detail: '管理插件的激活、停用、销毁等生命周期状态，支持自动清理'
    },
    'CircularDependencyDetector': {
      desc: '循环依赖检测器',
      detail: '运行时检测循环依赖，生成 Mermaid/DOT 可视化报告'
    },
    // Utils files
    'store': {
      desc: '插件存储类',
      detail: '管理插件的注册、获取、移除等操作，集成新架构组件'
    },
    'eventBus': {
      desc: '事件总线',
      detail: '插件间通信的发布/订阅系统，支持命名空间隔离'
    },
    'dependencyManager': {
      desc: '依赖管理工具',
      detail: '版本验证、依赖检查、循环依赖检测、加载顺序解析'
    },
    'pluginErrors': {
      desc: '错误类型定义',
      detail: '插件系统的各种错误类型，用于精细化错误处理'
    },
    // Hooks files
    'usePlugins': {
      desc: '插件列表 Hook',
      detail: '获取指定 section 的插件列表和上下文'
    },
    'usePluginEvent': {
      desc: '插件事件 Hook',
      detail: '订阅和监听插件系统事件'
    },
    'usePluginStatus': {
      desc: '插件状态 Hook',
      detail: '监听插件状态变化'
    },
    'usePluginDependencies': {
      desc: '插件依赖 Hook',
      detail: '获取插件依赖信息和状态'
    },
    'useVirtualPlugins': {
      desc: '虚拟化插件 Hook',
      detail: '优化大量插件的渲染性能，支持分页和懒加载'
    },
    // Component files
    'Plugins': {
      desc: '插件渲染组件',
      detail: '渲染指定 section 下的所有插件'
    },
    'PluginStoreProvider': {
      desc: '插件存储提供者',
      detail: '为 React 应用提供插件存储上下文'
    },
    // Type files
    'strict': {
      desc: '严格类型定义',
      detail: '为超大型项目提供的严格类型约束和接口定义'
    }
  };
  
  return descriptions[fileName] || { desc: fileName, detail: '' };
}

// 检查文件是否已有注释
function hasFileComment(content) {
  return content.trim().startsWith('/**') || content.trim().startsWith('/*');
}

// 为单个文件添加注释
function addCommentToFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  
  if (hasFileComment(content)) {
    console.log(`⏭️  跳过（已有注释）: ${filePath}`);
    return;
  }
  
  const { desc, detail } = getFileDescription(filePath);
  const moduleName = path.relative('src', filePath).replace(/\\/g, '/').replace(/\.tsx?$/, '');
  
  const comment = FILE_HEADER_COMMENT
    .replace('{description}', desc)
    .replace('{detailDescription}', detail)
    .replace('{moduleName}', moduleName);
  
  const newContent = comment + content;
  fs.writeFileSync(filePath, newContent);
  console.log(`✅ 已添加注释: ${filePath}`);
}

// 递归处理目录
function processDirectory(dir) {
  const fullPath = path.join(process.cwd(), dir);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  目录不存在: ${dir}`);
    return;
  }
  
  const items = fs.readdirSync(fullPath);
  
  items.forEach(item => {
    const itemPath = path.join(fullPath, item);
    const stat = fs.statSync(itemPath);
    
    if (stat.isDirectory()) {
      processDirectory(path.join(dir, item));
    } else if (item.endsWith('.ts') || item.endsWith('.tsx')) {
      // 跳过测试文件和类型声明文件
      if (!item.endsWith('.test.ts') && !item.endsWith('.d.ts')) {
        addCommentToFile(itemPath);
      }
    }
  });
}

// 主函数
function main() {
  console.log('🚀 开始为源码文件添加注释...\n');
  
  TARGET_DIRS.forEach(dir => {
    console.log(`📁 处理目录: ${dir}`);
    processDirectory(dir);
    console.log('');
  });
  
  console.log('✨ 注释添加完成！');
}

main();
