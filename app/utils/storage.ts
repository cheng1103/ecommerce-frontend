import { toast } from 'react-toastify';
import { 
  User, 
  Product, 
  CartItem, 
  Order, 
  Address, 
  InventoryItem, 
  Coupon, 
  Language
} from '../types';

// 存储键值接口
interface StorageData {
  currentUser: User | null;
  users: User[];
  cart: CartItem[];
  orders: Order[];
  wishlist: Product[];
  inventory: InventoryItem[];
  coupons: Coupon[];
  language: Language;
}

type StorageKey = keyof StorageData;

class StorageManager {
  private static instance: StorageManager;
  private listeners: Map<StorageKey, Set<(value: any) => void>> = new Map();

  static getInstance(): StorageManager {
    if (!this.instance) {
      this.instance = new StorageManager();
    }
    return this.instance;
  }

  // 获取默认值
  private getDefaultValue(key: StorageKey): any {
    const defaults: StorageData = {
      currentUser: null,
      users: [],
      cart: [],
      orders: [],
      wishlist: [],
      inventory: [],
      coupons: [],
      language: 'zh'
    };
    return defaults[key];
  }

  // 获取数据
  get<T = any>(key: StorageKey): T {
    if (typeof window === 'undefined') {
      return this.getDefaultValue(key) as T;
    }

    try {
      const data = localStorage.getItem(key);
      if (!data) {
        return this.getDefaultValue(key) as T;
      }
      
      const parsed = JSON.parse(data);
      return this.validateAndClean(key, parsed) ? parsed : this.getDefaultValue(key);
    } catch (error) {
      console.error(`读取 ${key} 时发生错误:`, error);
      toast.error(`数据读取失败，已重置为默认值`);
      return this.getDefaultValue(key) as T;
    }
  }

  // 设置数据
  set(key: StorageKey, value: any): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    try {
      if (!this.validateAndClean(key, value)) {
        console.error(`无效数据类型 for ${key}:`, value);
        toast.error(`数据验证失败`);
        return false;
      }

      localStorage.setItem(key, JSON.stringify(value));
      this.notifyListeners(key, value);
      return true;
    } catch (error) {
      console.error(`保存 ${key} 时发生错误:`, error);
      toast.error(`数据保存失败`);
      return false;
    }
  }

  // 删除数据
  remove(key: StorageKey): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    try {
      localStorage.removeItem(key);
      this.notifyListeners(key, this.getDefaultValue(key));
      return true;
    } catch (error) {
      console.error(`删除 ${key} 时发生错误:`, error);
      return false;
    }
  }

  // 订阅数据变化
  subscribe(key: StorageKey, callback: (value: any) => void): () => void {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    
    const keyListeners = this.listeners.get(key)!;
    keyListeners.add(callback);

    return () => {
      keyListeners.delete(callback);
      if (keyListeners.size === 0) {
        this.listeners.delete(key);
      }
    };
  }

  // 通知监听器
  private notifyListeners(key: StorageKey, value: any): void {
    const keyListeners = this.listeners.get(key);
    if (keyListeners) {
      keyListeners.forEach(callback => {
        try {
          callback(value);
        } catch (error) {
          console.error(`监听器回调错误 for ${key}:`, error);
        }
      });
    }
  }

  // 数据验证和清理
  private validateAndClean(key: StorageKey, value: any): boolean {
    if (value === null || value === undefined) {
      return key === 'currentUser';
    }

    switch (key) {
      case 'currentUser':
        return value === null || this.isValidUser(value);
      case 'users':
        return Array.isArray(value) && value.every(item => this.isValidUser(item));
      case 'cart':
        return Array.isArray(value) && value.every(item => this.isValidCartItem(item));
      case 'orders':
        return Array.isArray(value) && value.every(item => this.isValidOrder(item));
      case 'wishlist':
        return Array.isArray(value) && value.every(item => this.isValidProduct(item));
      case 'inventory':
        return Array.isArray(value) && value.every(item => this.isValidInventoryItem(item));
      case 'coupons':
        return Array.isArray(value) && value.every(item => this.isValidCoupon(item));
      case 'language':
        return value === 'zh' || value === 'en';
      default:
        return true;
    }
  }

  // 简单的数据验证方法
  private isValidUser(user: any): boolean {
    return (
      typeof user === 'object' &&
      typeof user.id === 'string' &&
      typeof user.email === 'string' &&
      typeof user.password === 'string' &&
      (user.role === undefined || ['customer', 'admin'].includes(user.role)) &&
      typeof user.createdAt === 'string'
    );
  }

  private isValidProduct(product: any): boolean {
    return (
      typeof product === 'object' &&
      typeof product.id === 'string' &&
      typeof product.name === 'string' &&
      typeof product.price === 'number' &&
      typeof product.category === 'string' &&
      typeof product.stock === 'number'
    );
  }

  private isValidCartItem(item: any): boolean {
    return (
      this.isValidProduct(item) &&
      typeof item.quantity === 'number' &&
      item.quantity > 0 &&
      typeof item.addedAt === 'string'
    );
  }

  private isValidOrder(order: any): boolean {
    return (
      typeof order === 'object' &&
      typeof order.id === 'string' &&
      typeof order.orderNumber === 'string' &&
      typeof order.userEmail === 'string' &&
      Array.isArray(order.items) &&
      typeof order.total === 'number' &&
      typeof order.createdAt === 'string'
    );
  }

  private isValidInventoryItem(item: any): boolean {
    return (
      typeof item === 'object' &&
      typeof item.productId === 'string' &&
      typeof item.available === 'number' &&
      typeof item.reserved === 'number' &&
      typeof item.sold === 'number'
    );
  }

  private isValidCoupon(coupon: any): boolean {
    return (
      typeof coupon === 'object' &&
      typeof coupon.code === 'string' &&
      typeof coupon.discount === 'number' &&
      ['percentage', 'fixed'].includes(coupon.type)
    );
  }

  // 清空所有数据
  clearAll(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    try {
      localStorage.clear();
      this.listeners.clear();
      toast.success('所有数据已清除');
      return true;
    } catch (error) {
      console.error('清除数据时发生错误:', error);
      toast.error('清除数据失败');
      return false;
    }
  }

  // 备份数据
  backup(): string | null {
    try {
      const backup: Partial<StorageData> = {};
      const keys: StorageKey[] = [
        'currentUser', 'users', 'cart', 'orders', 
        'wishlist', 'inventory', 'coupons', 'language'
      ];
      
      keys.forEach(key => {
        backup[key] = this.get(key);
      });
      
      return JSON.stringify(backup);
    } catch (error) {
      console.error('备份数据时发生错误:', error);
      return null;
    }
  }

  // 恢复数据
  restore(backupData: string): boolean {
    try {
      const data = JSON.parse(backupData);
      
      Object.entries(data).forEach(([key, value]) => {
        if (this.validateAndClean(key as StorageKey, value)) {
          this.set(key as StorageKey, value);
        }
      });
      
      toast.success('数据恢复成功');
      return true;
    } catch (error) {
      console.error('恢复数据时发生错误:', error);
      toast.error('数据恢复失败');
      return false;
    }
  }

  // 获取存储使用情况
  getStorageInfo(): { used: number; available: number; percentage: number } {
    if (typeof window === 'undefined') {
      return { used: 0, available: 0, percentage: 0 };
    }

    try {
      let totalSize = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage[key].length + key.length;
        }
      }

      const available = 5 * 1024 * 1024; // 假设 5MB 限制
      const percentage = (totalSize / available) * 100;

      return {
        used: totalSize,
        available: available - totalSize,
        percentage: Math.min(percentage, 100)
      };
    } catch (error) {
      console.error('获取存储信息时发生错误:', error);
      return { used: 0, available: 0, percentage: 0 };
    }
  }
}

// 导出单例实例
export const storage = StorageManager.getInstance();

// 导出类型
export type { StorageData, StorageKey };

// 便捷方法
export const getUser = (): User | null => storage.get<User | null>('currentUser');
export const setUser = (user: User | null): boolean => storage.set('currentUser', user);
export const getCart = (): CartItem[] => storage.get<CartItem[]>('cart');
export const setCart = (cart: CartItem[]): boolean => storage.set('cart', cart);
export const getOrders = (): Order[] => storage.get<Order[]>('orders');
export const setOrders = (orders: Order[]): boolean => storage.set('orders', orders);
export const getWishlist = (): Product[] => storage.get<Product[]>('wishlist');
export const setWishlist = (wishlist: Product[]): boolean => storage.set('wishlist', wishlist);
export const getLanguage = (): Language => storage.get<Language>('language');
export const setLanguage = (language: Language): boolean => storage.set('language', language); 