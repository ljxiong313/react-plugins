/**
 * @fileoverview 服务注册中心
 * @description 提供模块间服务发现机制，只存储服务实例引用，不存储业务数据
 * @module core/ServiceRegistry
 * @author react-plugins
 * @version 0.3.1
 */

/**
 * 服务元信息
 * @description 描述已注册服务的元数据，不包含任何业务数据
 */
export interface ServiceMeta {
  /** 服务名称（唯一标识） */
  name: string
  /** 服务实例引用（仅存储引用，不存储业务数据） */
  instance: unknown
  /** 所属模块 */
  module?: string
  /** 服务版本 */
  version?: string
  /** 服务类型标识（便于类型推断） */
  type?: string
  /** 服务描述 */
  description?: string
  /** 注册时间戳 */
  registeredAt: number
}

/**
 * 服务注册选项
 */
export interface RegisterServiceOptions {
  /** 所属模块 */
  module?: string
  /** 服务版本 */
  version?: string
  /** 服务类型标识 */
  type?: string
  /** 服务描述 */
  description?: string
}

/**
 * 服务变更事件
 */
export interface ServiceChangeEvent {
  /** 事件类型 */
  type: 'register' | 'unregister'
  /** 服务名称 */
  name: string
  /** 服务元信息（unregister 时可能为 undefined） */
  meta?: ServiceMeta
  /** 时间戳 */
  timestamp: number
}

/**
 * 服务注册监听器
 */
export type ServiceChangeListener = (event: ServiceChangeEvent) => void

/**
 * 服务注册中心
 * 
 * 设计原则：
 * - ✅ 只存储服务实例的引用（指针）
 * - ✅ 提供服务注册、发现、注销机制
 * - ✅ 与模块系统联动，追踪服务来源
 * - ❌ 禁止存储业务数据（如用户信息、token、配置等）
 * 
 * @example
 * // 注册服务
 * serviceRegistry.register('userService', userService, { module: 'user' })
 * 
 * // 获取服务
 * const userService = serviceRegistry.getService<UserService>('userService')
 * 
 * // 检查服务是否存在
 * if (serviceRegistry.has('userService')) { ... }
 */
export class ServiceRegistry {
  /** 服务存储（name -> ServiceMeta） */
  private services: Map<string, ServiceMeta> = new Map()

  /** 变更监听器 */
  private listeners: Set<ServiceChangeListener> = new Set()

  /**
   * 注册服务
   * 
   * @param name - 服务名称（唯一标识）
   * @param instance - 服务实例（仅存储引用）
   * @param options - 注册选项
   * 
   * @example
   * serviceRegistry.register('userService', userService, {
   *   module: 'user',
   *   version: '1.0.0'
   * })
   */
  register<T>(
    name: string,
    instance: T,
    options?: RegisterServiceOptions
  ): void {
    // 检查是否已注册
    if (this.services.has(name)) {
      const existing = this.services.get(name)!
      console.warn(
        `[ServiceRegistry] Service "${name}" already registered by module "${existing.module}", ` +
        `replacing with module "${options?.module || 'unknown'}"`
      )
    }

    const meta: ServiceMeta = {
      name,
      instance,
      module: options?.module,
      version: options?.version,
      type: options?.type,
      description: options?.description,
      registeredAt: Date.now()
    }

    this.services.set(name, meta)
    this.notifyListeners({
      type: 'register',
      name,
      meta,
      timestamp: Date.now()
    })
  }

  /**
   * 获取服务实例
   * 
   * @param name - 服务名称
   * @returns 服务实例，不存在则返回 undefined
   * 
   * @example
   * const userService = serviceRegistry.getService<UserService>('userService')
   * if (userService) {
   *   const user = await userService.getCurrentUser()
   * }
   */
  getService<T>(name: string): T | undefined {
    const meta = this.services.get(name)
    return meta?.instance as T | undefined
  }

  /**
   * 获取服务元信息
   * 
   * @param name - 服务名称
   * @returns 服务元信息，不存在则返回 undefined
   */
  getServiceMeta(name: string): ServiceMeta | undefined {
    return this.services.get(name)
  }

  /**
   * 检查服务是否存在
   * 
   * @param name - 服务名称
   * @returns 是否存在
   */
  has(name: string): boolean {
    return this.services.has(name)
  }

  /**
   * 注销服务
   * 
   * @param name - 服务名称
   * @returns 是否成功注销
   */
  unregister(name: string): boolean {
    const meta = this.services.get(name)
    if (!meta) {
      return false
    }

    this.services.delete(name)
    this.notifyListeners({
      type: 'unregister',
      name,
      meta,
      timestamp: Date.now()
    })
    
    return true
  }

  /**
   * 获取所有已注册的服务名称
   * 
   * @returns 服务名称列表
   */
  getServiceNames(): string[] {
    return Array.from(this.services.keys())
  }

  /**
   * 获取指定模块的所有服务
   * 
   * @param module - 模块名称
   * @returns 服务元信息列表
   */
  getServicesByModule(module: string): ServiceMeta[] {
    return Array.from(this.services.values())
      .filter(meta => meta.module === module)
  }

  /**
   * 获取所有服务的元信息
   * 
   * @returns 服务元信息列表
   */
  getAllServices(): ServiceMeta[] {
    return Array.from(this.services.values())
  }

  /**
   * 订阅服务变更事件
   * 
   * @param listener - 监听器函数
   * @returns 取消订阅函数
   */
  subscribe(listener: ServiceChangeListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * 等待服务可用
   * 
   * @param name - 服务名称
   * @param timeout - 超时时间（毫秒），默认 5000ms
   * @returns Promise，成功返回服务实例，超时抛出错误
   * 
   * @example
   * // 等待服务注册完成
   * const userService = await serviceRegistry.waitFor('userService')
   */
  async waitFor<T>(name: string, timeout = 5000): Promise<T> {
    // 如果服务已存在，直接返回
    const existing = this.services.get(name)
    if (existing) {
      return existing.instance as T
    }

    // 等待服务注册
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        unsubscribe()
        reject(new Error(`[ServiceRegistry] Timeout waiting for service "${name}"`))
      }, timeout)

      const unsubscribe = this.subscribe((event) => {
        if (event.type === 'register' && event.name === name) {
          clearTimeout(timer)
          unsubscribe()
          resolve(event.meta!.instance as T)
        }
      })
    })
  }

  /**
   * 清空所有服务
   * @description 仅用于测试或清理场景，生产环境慎用
   */
  clear(): void {
    const names = this.getServiceNames()
    for (const name of names) {
      this.unregister(name)
    }
  }

  /**
   * 获取服务统计信息
   * 
   * @returns 统计信息
   */
  getStats(): {
    total: number
    byModule: Record<string, number>
  } {
    const byModule: Record<string, number> = {}
    
    for (const meta of this.services.values()) {
      const module = meta.module || 'unknown'
      byModule[module] = (byModule[module] || 0) + 1
    }

    return {
      total: this.services.size,
      byModule
    }
  }

  /**
   * 通知监听器
   */
  private notifyListeners(event: ServiceChangeEvent): void {
    // 异步通知，避免阻塞
    setTimeout(() => {
      this.listeners.forEach(listener => {
        try {
          listener(event)
        } catch (err) {
          console.error('[ServiceRegistry] Listener error:', err)
        }
      })
    }, 0)
  }
}

/**
 * 全局服务注册中心实例
 * @description 单例模式，确保全局唯一
 */
export const serviceRegistry = new ServiceRegistry()

export default ServiceRegistry
