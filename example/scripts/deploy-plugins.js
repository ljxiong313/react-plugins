/**
 * @fileoverview 插件部署脚本
 * @description 将所有插件模块构建并复制到 Base 应用的 public/plugins 目录
 * @usage node scripts/deploy-plugins.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const pluginsDir = path.join(__dirname, '..', 'packages');
const basePluginsDir = path.join(__dirname, '..', 'packages', 'base', 'public', 'plugins');

// 确保目标目录存在
if (!fs.existsSync(basePluginsDir)) {
  fs.mkdirSync(basePluginsDir, { recursive: true });
}

// 插件列表
const plugins = ['plugin-user', 'plugin-billing', 'plugin-analytics', 'plugin-system'];

console.log('🚀 开始部署插件模块...\n');

plugins.forEach((pluginName) => {
  const pluginPath = path.join(pluginsDir, pluginName);
  
  if (!fs.existsSync(pluginPath)) {
    console.log(`⚠️  跳过 ${pluginName}: 目录不存在`);
    return;
  }

  console.log(`📦 构建 ${pluginName}...`);
  
  try {
    // 构建插件
    execSync('npm run build', {
      cwd: pluginPath,
      stdio: 'inherit'
    });

    // 复制构建产物
    const distPath = path.join(pluginPath, 'dist');
    const outputName = `${pluginName}.js`;
    const outputPath = path.join(basePluginsDir, outputName);

    // 查找构建产物
    const files = fs.readdirSync(distPath);
    const jsFile = files.find(f => f.endsWith('.js') && !f.endsWith('.map'));
    
    if (jsFile) {
      fs.copyFileSync(path.join(distPath, jsFile), outputPath);
      console.log(`✅ ${pluginName} 已部署到 ${outputPath}\n`);
    } else {
      console.log(`⚠️  ${pluginName}: 未找到构建产物\n`);
    }
  } catch (error) {
    console.error(`❌ ${pluginName} 构建失败:`, error.message);
  }
});

console.log('🎉 插件部署完成！');
console.log(`📂 部署目录: ${basePluginsDir}`);
