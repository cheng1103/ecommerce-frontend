import { products } from '../data/products';

export interface InventoryItem {
  productId: string;
  stock: number;
  reserved: number;
  lowStockThreshold: number;
  lastUpdated: string;
}

export class InventoryManager {
  private static STORAGE_KEY = 'inventory';


  static initializeInventory(): void {
    if (typeof window === 'undefined') return;
    
    const existingInventory = this.getInventory();
    if (existingInventory.length === 0) {
      const initialInventory: InventoryItem[] = products.map(product => ({
        productId: product.id,
        stock: product.stock,
        reserved: 0,
        lowStockThreshold: 5,
        lastUpdated: new Date().toISOString()
      }));
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(initialInventory));
    }
  }


  static getInventory(): InventoryItem[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }


  static getProductStock(productId: string): InventoryItem | null {
    const inventory = this.getInventory();
    return inventory.find(item => item.productId === productId) || null;
  }


  static checkStock(productId: string, quantity: number): boolean {
    const item = this.getProductStock(productId);
    if (!item) return false;
    
    const availableStock = item.stock - item.reserved;
    return availableStock >= quantity;
  }


  static reserveStock(productId: string, quantity: number): boolean {
    const inventory = this.getInventory();
    const itemIndex = inventory.findIndex(item => item.productId === productId);
    
    if (itemIndex === -1) return false;
    
    const item = inventory[itemIndex];
    const availableStock = item.stock - item.reserved;
    
    if (availableStock < quantity) return false;
    

    inventory[itemIndex] = {
      ...item,
      reserved: item.reserved + quantity,
      lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(inventory));
    return true;
  }


  static releaseStock(productId: string, quantity: number): void {
    const inventory = this.getInventory();
    const itemIndex = inventory.findIndex(item => item.productId === productId);
    
    if (itemIndex === -1) return;
    
    const item = inventory[itemIndex];
    inventory[itemIndex] = {
      ...item,
      reserved: Math.max(0, item.reserved - quantity),
      lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(inventory));
  }


  static confirmStockReduction(productId: string, quantity: number): boolean {
    const inventory = this.getInventory();
    const itemIndex = inventory.findIndex(item => item.productId === productId);
    
    if (itemIndex === -1) return false;
    
    const item = inventory[itemIndex];
    

    if (item.reserved < quantity) return false;
    

    inventory[itemIndex] = {
      ...item,
      stock: item.stock - quantity,
      reserved: item.reserved - quantity,
      lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(inventory));
    return true;
  }


  static restockProduct(productId: string, quantity: number): boolean {
    const inventory = this.getInventory();
    const itemIndex = inventory.findIndex(item => item.productId === productId);
    
    if (itemIndex === -1) return false;
    
    const item = inventory[itemIndex];
    inventory[itemIndex] = {
      ...item,
      stock: item.stock + quantity,
      lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(inventory));
    return true;
  }


  static getLowStockProducts(): InventoryItem[] {
    const inventory = this.getInventory();
    return inventory.filter(item => {
      const availableStock = item.stock - item.reserved;
      return availableStock <= item.lowStockThreshold;
    });
  }


  static setLowStockThreshold(productId: string, threshold: number): boolean {
    const inventory = this.getInventory();
    const itemIndex = inventory.findIndex(item => item.productId === productId);
    
    if (itemIndex === -1) return false;
    
    inventory[itemIndex].lowStockThreshold = threshold;
    inventory[itemIndex].lastUpdated = new Date().toISOString();
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(inventory));
    return true;
  }


  static getInventoryStats() {
    const inventory = this.getInventory();
    const lowStockProducts = this.getLowStockProducts();
    
    const totalProducts = inventory.length;
    const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
    const totalReserved = inventory.reduce((sum, item) => sum + item.reserved, 0);
    const outOfStockProducts = inventory.filter(item => item.stock === 0).length;
    
    return {
      totalProducts,
      totalStock,
      totalReserved,
      availableStock: totalStock - totalReserved,
      outOfStockProducts,
      lowStockProducts: lowStockProducts.length,
      lowStockItems: lowStockProducts
    };
  }
} 
 