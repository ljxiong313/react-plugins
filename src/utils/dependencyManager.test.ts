import {
  validateVersion,
  getMissingDependencies,
  checkDependencies,
  detectCircularDependency,
  resolveLoadOrder
} from './dependencyManager';
import { PluginOption } from '../types';

describe('dependencyManager', () => {
  describe('validateVersion', () => {
    it('should return true for exact match', () => {
      expect(validateVersion('1.0.0', '1.0.0')).toBe(true);
    });

    it('should return true for wildcard', () => {
      expect(validateVersion('*', '1.0.0')).toBe(true);
    });

    it('should handle caret (^) for compatible versions', () => {
      expect(validateVersion('^1.0.0', '1.0.0')).toBe(true);
      expect(validateVersion('^1.0.0', '1.1.0')).toBe(true);
      expect(validateVersion('^1.0.0', '1.5.0')).toBe(true);
      expect(validateVersion('^1.0.0', '2.0.0')).toBe(false);
    });

    it('should handle tilde (~) for approximate versions', () => {
      expect(validateVersion('~1.0.0', '1.0.0')).toBe(true);
      expect(validateVersion('~1.0.0', '1.0.5')).toBe(true);
      expect(validateVersion('~1.0.0', '1.1.0')).toBe(false);
    });

    it('should handle greater than or equal (>=)', () => {
      expect(validateVersion('>=1.0.0', '1.0.0')).toBe(true);
      expect(validateVersion('>=1.0.0', '2.0.0')).toBe(true);
      expect(validateVersion('>=1.0.0', '0.9.0')).toBe(false);
    });

    it('should handle greater than (>)', () => {
      expect(validateVersion('>1.0.0', '1.0.0')).toBe(false);
      expect(validateVersion('>1.0.0', '1.0.1')).toBe(true);
      expect(validateVersion('>1.0.0', '2.0.0')).toBe(true);
    });

    it('should handle less than or equal (<=)', () => {
      expect(validateVersion('<=1.0.0', '1.0.0')).toBe(true);
      expect(validateVersion('<=1.0.0', '0.9.0')).toBe(true);
      expect(validateVersion('<=1.0.0', '1.0.1')).toBe(false);
    });

    it('should handle less than (<)', () => {
      expect(validateVersion('<1.0.0', '0.9.0')).toBe(true);
      expect(validateVersion('<1.0.0', '1.0.0')).toBe(false);
      expect(validateVersion('<1.0.0', '1.0.1')).toBe(false);
    });

    it('should handle x wildcard', () => {
      expect(validateVersion('1.x', '1.0.0')).toBe(true);
      expect(validateVersion('1.x', '1.5.0')).toBe(true);
      expect(validateVersion('1.x', '2.0.0')).toBe(false);
    });
  });

  describe('getMissingDependencies', () => {
    it('should return empty arrays when all dependencies exist', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'test-plugin',
        dependencies: ['dep1', 'dep2']
      };

      const allPlugins: PluginOption[] = [
        { component: () => null, name: 'dep1' },
        { component: () => null, name: 'dep2' }
      ];

      const result = getMissingDependencies(plugin, allPlugins);
      expect(result.required).toEqual([]);
      expect(result.optional).toEqual([]);
    });

    it('should detect missing required dependencies', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'test-plugin',
        dependencies: ['dep1', 'missing-dep']
      };

      const allPlugins: PluginOption[] = [
        { component: () => null, name: 'dep1' }
      ];

      const result = getMissingDependencies(plugin, allPlugins);
      expect(result.required).toEqual(['missing-dep']);
    });

    it('should handle versioned dependencies', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'test-plugin',
        dependencies: ['dep1@^1.0.0']
      };

      const allPlugins: PluginOption[] = [
        { component: () => null, name: 'dep1', version: '1.5.0' }
      ];

      const result = getMissingDependencies(plugin, allPlugins);
      expect(result.required).toEqual([]);
    });
  });

  describe('checkDependencies', () => {
    it('should return satisfied when all dependencies are met', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'test-plugin',
        dependencies: ['dep1']
      };

      const allPlugins: PluginOption[] = [
        { component: () => null, name: 'dep1' }
      ];

      const result = checkDependencies(plugin, allPlugins);
      expect(result.satisfied).toBe(true);
      expect(result.missing).toEqual([]);
    });

    it('should detect missing dependencies', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'test-plugin',
        dependencies: ['missing-dep']
      };

      const allPlugins: PluginOption[] = [];

      const result = checkDependencies(plugin, allPlugins);
      expect(result.satisfied).toBe(false);
      expect(result.missing).toContain('missing-dep');
    });

    it('should detect version mismatches when checkVersions is true', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'test-plugin',
        dependencies: ['dep1@^1.0.0']
      };

      const allPlugins: PluginOption[] = [
        { component: () => null, name: 'dep1', version: '2.0.0' }
      ];

      const result = checkDependencies(plugin, allPlugins, true);
      expect(result.satisfied).toBe(false);
      expect(result.versionMismatches).toHaveLength(1);
      expect(result.versionMismatches[0].dep).toBe('dep1');
    });
  });

  describe('detectCircularDependency', () => {
    it('should return null when no circular dependency', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'plugin-a',
        dependencies: ['plugin-b']
      };

      const allPlugins: PluginOption[] = [
        { component: () => null, name: 'plugin-b' }
      ];

      const result = detectCircularDependency(plugin, allPlugins);
      expect(result).toBeNull();
    });

    it('should detect direct circular dependency', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'plugin-a',
        dependencies: ['plugin-b']
      };

      const allPlugins: PluginOption[] = [
        plugin,
        {
          component: () => null,
          name: 'plugin-b',
          dependencies: ['plugin-a']
        }
      ];

      const result = detectCircularDependency(plugin, allPlugins);
      expect(result).not.toBeNull();
      expect(result).toContain('plugin-a');
      expect(result).toContain('plugin-b');
    });

    it('should detect indirect circular dependency', () => {
      const plugin: PluginOption = {
        component: () => null,
        name: 'plugin-a',
        dependencies: ['plugin-b']
      };

      const allPlugins: PluginOption[] = [
        plugin,
        {
          component: () => null,
          name: 'plugin-b',
          dependencies: ['plugin-c']
        },
        {
          component: () => null,
          name: 'plugin-c',
          dependencies: ['plugin-a']
        }
      ];

      const result = detectCircularDependency(plugin, allPlugins);
      expect(result).not.toBeNull();
    });
  });

  describe('resolveLoadOrder', () => {
    it('should return plugins in correct dependency order', () => {
      const plugins: PluginOption[] = [
        {
          component: () => null,
          name: 'plugin-b',
          dependencies: ['plugin-a']
        },
        {
          component: () => null,
          name: 'plugin-a'
        }
      ];

      const result = resolveLoadOrder(plugins);
      const names = result.map((p) => p.name);
      expect(names.indexOf('plugin-a')).toBeLessThan(names.indexOf('plugin-b'));
    });

    it('should handle plugins with no dependencies', () => {
      const plugins: PluginOption[] = [
        { component: () => null, name: 'plugin-a' },
        { component: () => null, name: 'plugin-b' }
      ];

      const result = resolveLoadOrder(plugins);
      expect(result).toHaveLength(2);
    });

    it('should handle complex dependency chain', () => {
      const plugins: PluginOption[] = [
        {
          component: () => null,
          name: 'plugin-c',
          dependencies: ['plugin-b']
        },
        {
          component: () => null,
          name: 'plugin-b',
          dependencies: ['plugin-a']
        },
        { component: () => null, name: 'plugin-a' }
      ];

      const result = resolveLoadOrder(plugins);
      const names = result.map((p) => p.name);
      expect(names).toEqual(['plugin-a', 'plugin-b', 'plugin-c']);
    });
  });
});
