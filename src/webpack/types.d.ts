declare module 'webpack' {
  export interface Compiler {
    hooks: {
      compilation: {
        tap(name: string, callback: (compilation: Compilation) => void): void;
      };
      afterCompile: {
        tap(name: string, callback: (compilation: Compilation) => void): void;
      };
      done: {
        tap(name: string, callback: (stats: any) => void): void;
      };
    };
    plugin(name: string, callback: (compilation: any) => void): void;
  }

  export interface Compilation {
    hash?: string;
    modules: any[];
    assets: { [key: string]: { source(): string; size(): number } };
    errors: Error[];
    warnings: string[];
    hooks: {
      optimizeModules: {
        tap(name: string, callback: (modules: any[]) => void): void;
      };
    };
    plugin(name: string, callback: (modules: any[]) => void): void;
  }
}
