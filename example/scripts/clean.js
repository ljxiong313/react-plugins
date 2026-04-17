/**
 * @fileoverview 清理脚本
 * @description 清理所有 node_modules 和 dist 目录
 */

const fs = require('fs');
const path = require('path');

const packagesDir = path.join(__dirname, '..', 'packages');
const rootDir = path.join(__dirname, '..');

function removeDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
    console.log(`✓ 已删除: ${dirPath}`);
  }
}

console.log('🧹 开始清理...\n');

// 清理根目录
removeDir(path.join(rootDir, 'node_modules'));

// 清理各个包
const packages = ['base', 'shared-types', 'plugin-user', 'plugin-billing', 'plugin-analytics', 'plugin-system'];
packages.forEach(pkg => {
  const pkgPath = path.join(packagesDir, pkg);
  removeDir(path.join(pkgPath, 'node_modules'));
  removeDir(path.join(pkgPath, 'dist'));
});

console.log('\n✅ 清理完成！');

