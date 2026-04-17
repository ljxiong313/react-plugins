import './index.css';

import React, { Suspense } from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import { store, printSystemReport } from './core/pluginSystem';
import { PluginStoreProvider } from '@spes/react-plugins';

// ============================================
// 导入各模块（自动注册插件）
// ============================================
import './modules/user';
import './modules/billing';
import './modules/analytics';
import './modules/system';

// ============================================
// 打印系统报告
// ============================================
setTimeout(printSystemReport, 1000);

ReactDOM.render(
  <Suspense fallback='Loading...'>
    <PluginStoreProvider store={store}>
      <App />
    </PluginStoreProvider>
  </Suspense>,
  document.getElementById('root')
);
