/**
 * @fileoverview 应用主组件
 * @description React Plugins 完整示例应用
 * @module App
 */

import React from 'react';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import MainContent from './components/Layout/MainContent';

const App: React.FC = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#ecf0f1'
      }}
    >
      <Header />
      <Sidebar />
      <MainContent />
    </div>
  );
};

export default App;
