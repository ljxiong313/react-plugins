/**
 * @fileoverview PluginStoreProvider.tsx
 * @description
 * @module components/PluginStoreProvider
 * @author react-plugins
 * @version 0.3.1
 */
import React from 'react';
import PluginStore from '../utils/store';
declare type ProviderContextType = {
    store: PluginStore;
};
export declare const ProviderContext: React.Context<ProviderContextType>;
declare type PluginStoreProviderProps = ProviderContextType & {
    children: React.ReactNode;
};
declare const PluginStoreProvider: React.FC<PluginStoreProviderProps>;
export default PluginStoreProvider;
