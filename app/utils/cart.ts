export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string | { zh: string; en: string };
  stock: number;
  discount?: number;
  featured?: boolean;
  brand?: string;
  images?: string[];
}

export interface CartItem extends Product {
  quantity: number;
  addedAt: string;
}

// 触发购物车状态变化事件
const triggerCartUpdate = () => {
  window.dispatchEvent(new CustomEvent('cartStateChanged'));
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'cart',
    newValue: localStorage.getItem('cart'),
  }));
};

export const addToCart = (product: Product, quantity: number = 1): boolean => {
  try {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ ...product, quantity, addedAt: new Date().toISOString() });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    triggerCartUpdate();
    return true;
  } catch (error) {
    console.error('Error adding to cart:', error);
    return false;
  }
};

export const removeFromCart = (productId: string): boolean => {
  try {
    const cart = getCart();
    const updatedCart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    triggerCartUpdate();
    return true;
  } catch (error) {
    console.error('Error removing from cart:', error);
    return false;
  }
};

export const updateCartItemQuantity = (productId: string, quantity: number): boolean => {
  try {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
      item.quantity = quantity;
      localStorage.setItem('cart', JSON.stringify(cart));
      triggerCartUpdate();
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error updating cart item quantity:', error);
    return false;
  }
};

export const getCart = (): CartItem[] => {
  try {
    const cartData = localStorage.getItem('cart');
    if (!cartData) return [];
    
    const cart = JSON.parse(cartData);
    // 确保所有项目都有addedAt字段
    const fixedCart = cart.map((item: any) => ({
      ...item,
      addedAt: item.addedAt || new Date().toISOString()
    }));
    
    // 如果有项目被修复，保存回localStorage
    if (fixedCart.some((item: any, index: number) => !cart[index].addedAt)) {
      localStorage.setItem('cart', JSON.stringify(fixedCart));
    }
    
    return fixedCart;
  } catch (error) {
    console.error('Error getting cart:', error);
    return [];
  }
};

export const clearCart = (): boolean => {
  try {
    localStorage.setItem('cart', JSON.stringify([]));
    triggerCartUpdate();
    return true;
  } catch (error) {
    console.error('Error clearing cart:', error);
    return false;
  }
};

export const getCartTotal = (): number => {
  const cart = getCart();
  return cart.reduce((total, item) => {
    const price = item.discount ? Math.round(item.price * item.discount) : item.price;
    return total + price * item.quantity;
  }, 0);
};

export const getCartItemCount = (): number => {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
};

// 愿望清单功能
export const addToWishlist = (product: Product): boolean => {
  try {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      return false;
    }
    
    const user = JSON.parse(currentUser);
    const wishlistKey = `wishlist_${user.email}`;
    const wishlist = getWishlist();
    
    // 检查是否已在愿望清单中
    if (wishlist.find(item => item.id === product.id)) {
      return false; // 已存在
    }
    
    wishlist.push(product);
    localStorage.setItem(wishlistKey, JSON.stringify(wishlist));
    return true;
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return false;
  }
};

export const removeFromWishlist = (productId: string): boolean => {
  try {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      return false;
    }
    
    const user = JSON.parse(currentUser);
    const wishlistKey = `wishlist_${user.email}`;
    const wishlist = getWishlist();
    const updatedWishlist = wishlist.filter(item => item.id !== productId);
    
    localStorage.setItem(wishlistKey, JSON.stringify(updatedWishlist));
    return true;
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return false;
  }
};

export const getWishlist = (): Product[] => {
  try {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      return [];
    }
    
    const user = JSON.parse(currentUser);
    const wishlistKey = `wishlist_${user.email}`;
    const wishlistData = localStorage.getItem(wishlistKey);
    return wishlistData ? JSON.parse(wishlistData) : [];
  } catch (error) {
    console.error('Error getting wishlist:', error);
    return [];
  }
};

export const isInWishlist = (productId: string): boolean => {
  try {
    const wishlist = getWishlist();
    return wishlist.some(item => item.id === productId);
  } catch (error) {
    console.error('Error checking wishlist:', error);
    return false;
  }
};

export const clearWishlist = (): boolean => {
  try {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      return false;
    }
    
    const user = JSON.parse(currentUser);
    const wishlistKey = `wishlist_${user.email}`;
    localStorage.setItem(wishlistKey, JSON.stringify([]));
    return true;
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    return false;
  }
}; 