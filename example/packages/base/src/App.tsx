import React from 'react';
import PluginHost from './core/PluginHost';
import Layout from './components/Layout';

const App: React.FC = () => {
  return (
    <>
      <PluginHost />
      <Layout />
    </>
  );
};

export default App;
