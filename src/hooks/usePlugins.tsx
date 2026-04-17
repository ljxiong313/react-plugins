/**
 * @fileoverview usePlugins.tsx
 * @description 
 * @module hooks/usePlugins
 * @author react-plugins
 * @version 0.3.1
 */

import React, { useContext, useEffect, useMemo, useReducer } from 'react';
import { ProviderContext } from '../components/PluginStoreProvider';
import PluginStore from '../utils/store';

export interface UsePluginsContextReturn {
  store: PluginStore;
}

/**
 * 获取 PluginStore 上下文
 */
export const usePluginsContext = (): UsePluginsContextReturn => {
  const context = useContext(ProviderContext);
  if (!context || !context.store) {
    throw new Error(
      'usePluginsContext must be used within a PluginStoreProvider'
    );
  }
  return context;
};

const usePlugins = (section: string): Array<JSX.Element> => {
  const { store } = usePluginsContext();
  const [, forceRender] = useReducer((s) => s + 1, 0);

  useEffect(() => {
    const unsub = store.subscribe(() => {
      forceRender();
    });

    return (): void => {
      unsub();
    };
  }, [store]);

  const plugins = store.getPluginsForSection(section);

  return useMemo(
    () =>
      plugins.map((component) => {
        if (React.isValidElement(component)) {
          return (component as unknown) as JSX.Element;
        } else {
          const Component = component as React.ComponentType;
          return <Component />;
        }
      }),
    [plugins]
  );
};

export default usePlugins;
