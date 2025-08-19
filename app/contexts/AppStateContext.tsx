'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { User, Product, CartItem, Order } from '../types';
import { toast } from 'react-toastify';

interface AppState {
  user: User | null;
  cart: CartItem[];
  orders: Order[];
  wishlist: Product[];
  isLoading: boolean;
  error: string | null;
}

type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_CART'; payload: CartItem[] }
  | { type: 'ADD_TO_CART'; payload: { product: Product; quantity: number } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'SET_WISHLIST'; payload: Product[] }
  | { type: 'ADD_TO_WISHLIST'; payload: Product }
  | { type: 'REMOVE_FROM_WISHLIST'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: AppState = {
  user: null,
  cart: [],
  orders: [],
  wishlist: [],
  isLoading: false,
  error: null,
};

function appStateReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_CART':
      return { ...state, cart: action.payload };
    
    case 'ADD_TO_CART': {
      const { product, quantity } = action.payload;
      const existingItem = state.cart.find(item => item.id === product.id);
      
      let newCart: CartItem[];
      if (existingItem) {
        newCart = state.cart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        const cartItem: CartItem = {
          ...product,
          quantity,
          addedAt: new Date().toISOString()
        };
        newCart = [...state.cart, cartItem];
      }
      
      storage.set('cart', newCart);
      return { ...state, cart: newCart };
    }
    
    case 'REMOVE_FROM_CART': {
      const newCart = state.cart.filter(item => item.id !== action.payload);
      storage.set('cart', newCart);
      return { ...state, cart: newCart };
    }
    
    case 'UPDATE_CART_QUANTITY': {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        const newCart = state.cart.filter(item => item.id !== productId);
        storage.set('cart', newCart);
        return { ...state, cart: newCart };
      }
      
      const newCart = state.cart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      );
      storage.set('cart', newCart);
      return { ...state, cart: newCart };
    }
    
    case 'CLEAR_CART':
      storage.set('cart', []);
      return { ...state, cart: [] };
    
    case 'SET_ORDERS':
      return { ...state, orders: action.payload };
    
    case 'ADD_ORDER': {
      const newOrders = [...state.orders, action.payload];
      storage.set('orders', newOrders);
      return { ...state, orders: newOrders };
    }
    
    case 'SET_WISHLIST':
      return { ...state, wishlist: action.payload };
    
    case 'ADD_TO_WISHLIST': {
      const newWishlist = [...state.wishlist, action.payload];
      storage.set('wishlist', newWishlist);
      return { ...state, wishlist: newWishlist };
    }
    
    case 'REMOVE_FROM_WISHLIST': {
      const newWishlist = state.wishlist.filter(item => item.id !== action.payload);
      storage.set('wishlist', newWishlist);
      return { ...state, wishlist: newWishlist };
    }
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    default:
      return state;
  }
}

interface AppStateContextType {
  state: AppState;
  actions: {
    setUser: (user: User | null) => void;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => void;
    addToCart: (product: Product, quantity?: number) => void;
    removeFromCart: (productId: string) => void;
    updateCartQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    addToWishlist: (product: Product) => boolean;
    removeFromWishlist: (productId: string) => void;
    createOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => Order;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
  };
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appStateReducer, initialState);

  // 初始化数据
  useEffect(() => {
    try {
      const user = storage.get('currentUser');
      const cart = storage.get('cart');
      const orders = storage.get('orders');
      const wishlist = storage.get('wishlist');

      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_CART', payload: cart });
      dispatch({ type: 'SET_ORDERS', payload: orders });
      dispatch({ type: 'SET_WISHLIST', payload: wishlist });
    } catch (error) {
      console.error('初始化应用状态时发生错误:', error);
      dispatch({ type: 'SET_ERROR', payload: '应用初始化失败' });
    }
  }, []);

  // 监听存储变化
  useEffect(() => {
    const unsubscribeUser = storage.subscribe('currentUser', (user) => {
      dispatch({ type: 'SET_USER', payload: user });
    });

    const unsubscribeCart = storage.subscribe('cart', (cart) => {
      dispatch({ type: 'SET_CART', payload: cart });
    });

    const unsubscribeOrders = storage.subscribe('orders', (orders) => {
      dispatch({ type: 'SET_ORDERS', payload: orders });
    });

    const unsubscribeWishlist = storage.subscribe('wishlist', (wishlist) => {
      dispatch({ type: 'SET_WISHLIST', payload: wishlist });
    });

    return () => {
      unsubscribeUser();
      unsubscribeCart();
      unsubscribeOrders();
      unsubscribeWishlist();
    };
  }, []);

  const actions = {
    setUser: useCallback((user: User | null) => {
      storage.set('currentUser', user);
      dispatch({ type: 'SET_USER', payload: user });
    }, []),

    login: useCallback(async (email: string, password: string): Promise<boolean> => {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        const users = storage.get('users');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
          storage.set('currentUser', user);
          dispatch({ type: 'SET_USER', payload: user });
          toast.success('登录成功！');
          return true;
        } else {
          dispatch({ type: 'SET_ERROR', payload: '邮箱或密码错误' });
          toast.error('邮箱或密码错误');
          return false;
        }
      } catch (error) {
        console.error('登录失败:', error);
        dispatch({ type: 'SET_ERROR', payload: '登录过程中发生错误' });
        toast.error('登录失败，请稍后重试');
        return false;
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    }, []),

    logout: useCallback(() => {
      storage.remove('currentUser');
      dispatch({ type: 'SET_USER', payload: null });
      dispatch({ type: 'CLEAR_CART' });
      toast.success('已成功登出');
    }, []),

    addToCart: useCallback((product: Product, quantity: number = 1) => {
      if (!state.user) {
        toast.error('请先登录！');
        return;
      }

      if (product.stock <= 0) {
        toast.error('商品库存不足');
        return;
      }

      dispatch({ type: 'ADD_TO_CART', payload: { product, quantity } });
      toast.success(`${product.name} 已加入购物车！`);
    }, [state.user]),

    removeFromCart: useCallback((productId: string) => {
      dispatch({ type: 'REMOVE_FROM_CART', payload: productId });
      toast.success('商品已从购物车移除');
    }, []),

    updateCartQuantity: useCallback((productId: string, quantity: number) => {
      dispatch({ type: 'UPDATE_CART_QUANTITY', payload: { productId, quantity } });
    }, []),

    clearCart: useCallback(() => {
      dispatch({ type: 'CLEAR_CART' });
      toast.success('购物车已清空');
    }, []),

    addToWishlist: useCallback((product: Product): boolean => {
      if (!state.user) {
        toast.error('请先登录！');
        return false;
      }

      const isAlreadyInWishlist = state.wishlist.some(item => item.id === product.id);
      if (isAlreadyInWishlist) {
        toast.info('商品已在愿望清单中');
        return false;
      }

      dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
      toast.success(`${product.name} 已加入愿望清单！`);
      return true;
    }, [state.user, state.wishlist]),

    removeFromWishlist: useCallback((productId: string) => {
      dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: productId });
      toast.success('商品已从愿望清单移除');
    }, []),

    createOrder: useCallback((orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Order => {
      const order: Order = {
        ...orderData,
        id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        orderNumber: `ORD${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      dispatch({ type: 'ADD_ORDER', payload: order });
      toast.success(`订单 ${order.orderNumber} 创建成功！`);
      
      return order;
    }, []),

    setLoading: useCallback((loading: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: loading });
    }, []),

    setError: useCallback((error: string | null) => {
      dispatch({ type: 'SET_ERROR', payload: error });
    }, []),
  };

  const contextValue: AppStateContextType = {
    state,
    actions,
  };

  return (
    <AppStateContext.Provider value={contextValue}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextType {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

// 兼容性 hook，用于渐进式迁移
export function useAuth() {
  const { state, actions } = useAppState();
  
  return {
    user: state.user,
    isAuthenticated: !!state.user,
    isLoading: state.isLoading,
    error: state.error,
    login: actions.login,
    logout: actions.logout,
    setUser: actions.setUser,
  };
}

export function useCart() {
  const { state, actions } = useAppState();
  
  const cartTotal = state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartItemCount = state.cart.reduce((count, item) => count + item.quantity, 0);
  
  return {
    cart: state.cart,
    cartTotal,
    cartItemCount,
    addToCart: actions.addToCart,
    removeFromCart: actions.removeFromCart,
    updateQuantity: actions.updateCartQuantity,
    clearCart: actions.clearCart,
  };
}

export function useWishlist() {
  const { state, actions } = useAppState();
  
  return {
    wishlist: state.wishlist,
    addToWishlist: actions.addToWishlist,
    removeFromWishlist: actions.removeFromWishlist,
    isInWishlist: (productId: string) => state.wishlist.some(item => item.id === productId),
  };
} 