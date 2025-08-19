'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageToggle from './LanguageToggle';
import { storage } from '../utils/storage';
import { User, CartItem } from '../types';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();

  useEffect(() => {
    // 初始化用户状态
    const updateUserState = () => {
      const currentUser = storage.get<User | null>('currentUser');
      setUser(currentUser);
    };

    // 初始化购物车状态
    const updateCartState = () => {
      try {
        // 先尝试从localStorage直接获取，以兼容旧数据
        const cartData = localStorage.getItem('cart');
        if (!cartData) {
          setCartCount(0);
          return;
        }
        
        const cart = JSON.parse(cartData);
        if (Array.isArray(cart)) {
          // 修复缺少addedAt字段的数据
          const fixedCart = cart.map(item => ({
            ...item,
            addedAt: item.addedAt || new Date().toISOString()
          }));
          
          // 如果数据被修复了，保存回localStorage
          if (fixedCart.some((item, index) => !cart[index].addedAt)) {
            localStorage.setItem('cart', JSON.stringify(fixedCart));
          }
          
          const totalCount = fixedCart.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
        setCartCount(totalCount);
        } else {
          setCartCount(0);
        }
      } catch (error) {
        console.error('Error updating cart state:', error);
        setCartCount(0);
      }
    };

    // 初始化状态
    updateUserState();
    updateCartState();
    
    // 添加调试功能（只在开发环境）
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      (window as any).debugCart = () => {
        console.log('🛒 购物车调试信息:');
        const cartData = localStorage.getItem('cart');
        console.log('原始数据:', cartData);
        
        if (cartData) {
          try {
            const cart = JSON.parse(cartData);
            console.log('解析后数据:', cart);
            console.log('数据类型:', Array.isArray(cart) ? '数组' : typeof cart);
            
            if (Array.isArray(cart)) {
              console.log('商品数量:', cart.length);
              console.log('总数量:', cart.reduce((sum, item) => sum + (item.quantity || 0), 0));
              
              // 检查是否缺少addedAt字段
              const missingAddedAt = cart.filter(item => !item.addedAt);
              if (missingAddedAt.length > 0) {
                console.warn('缺少addedAt字段的商品:', missingAddedAt);
              }
            }
          } catch (error) {
            console.error('解析购物车数据失败:', error);
          }
        } else {
          console.log('购物车为空');
        }
        
        // 显示当前购物车计数
        console.log('当前显示的购物车数量:', cartCount);
      };
      
      (window as any).fixCart = () => {
        console.log('🔧 修复购物车数据...');
        const cartData = localStorage.getItem('cart');
        if (cartData) {
          try {
            const cart = JSON.parse(cartData);
            if (Array.isArray(cart)) {
              const fixedCart = cart.map(item => ({
                ...item,
                addedAt: item.addedAt || new Date().toISOString(),
                quantity: item.quantity || 1
              }));
              
              localStorage.setItem('cart', JSON.stringify(fixedCart));
              updateCartState();
              console.log('✅ 购物车数据已修复:', fixedCart);
            }
          } catch (error) {
            console.error('修复购物车数据失败:', error);
          }
        }
      };
      
      console.log('💡 购物车调试工具已加载:');
      console.log('- debugCart() - 查看购物车调试信息');
      console.log('- fixCart() - 修复购物车数据');
    }

    // 监听storage事件（localStorage变化）
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'currentUser') {
        updateUserState();
      }
      if (e.key === 'cart') {
        updateCartState();
      }
    };

    // 监听自定义事件（同页面内的状态变化）
    const handleUserChange = () => {
      updateUserState();
    };

    const handleCartChange = () => {
      updateCartState();
    };

    // 添加事件监听器
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userStateChanged', handleUserChange);
    window.addEventListener('cartStateChanged', handleCartChange);

    // 页面可见性变化时也更新状态
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateUserState();
        updateCartState();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 清理事件监听器
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userStateChanged', handleUserChange);
      window.removeEventListener('cartStateChanged', handleCartChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // 路由变化时也更新状态
  useEffect(() => {
    const updateStates = () => {
      const currentUser = localStorage.getItem('currentUser');
      if (currentUser) {
        try {
          setUser(JSON.parse(currentUser));
        } catch (error) {
          setUser(null);
        }
      } else {
        setUser(null);
      }

      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalCount = cart.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0);
        setCartCount(totalCount);
      } catch (error) {
        setCartCount(0);
      }
    };

    updateStates();
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('cart'); // 清空购物车
    setUser(null);
    setCartCount(0);
    // 触发自定义事件通知其他组件
    window.dispatchEvent(new CustomEvent('userStateChanged'));
    router.push('/login');
  };

  return (
    <nav className="bg-white shadow sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-xl font-bold text-indigo-600 hover:text-indigo-800 transition">
              {t('nav.brand')}
            </Link>
            <Link href="/products" className="text-gray-700 hover:text-indigo-600 font-medium transition">
              {t('nav.products')}
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* 语言切换 */}
            <LanguageToggle />
            
            {/* 浏览历史 */}
            <Link href="/history" className="relative group" title={t('nav.history')}>
              <svg className="h-6 w-6 text-gray-600 group-hover:text-purple-500 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </Link>

            {/* 愿望清单 */}
            <Link href="/wishlist" className="relative group" title={t('nav.wishlist')}>
              <svg className="h-6 w-6 text-gray-600 group-hover:text-red-500 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </Link>
            
            {/* 购物车 */}
            <Link href="/cart" className="relative group" title={t('nav.cart')}>
              <span className="inline-block align-middle">
                <svg className="h-6 w-6 text-gray-600 group-hover:text-indigo-600 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 font-bold">{cartCount}</span>
              )}
            </Link>
            
            {user ? (
              <>
                <span className="text-gray-700 text-sm font-medium">
                  {t('nav.welcome')}{user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-sm transition-colors"
                >
                  {t('nav.logout')}
                </button>
                <Link href="/profile" className="text-indigo-600 hover:text-indigo-500 text-sm">
                  {t('nav.profile')}
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="text-indigo-600 hover:text-indigo-500 text-sm">
                  {t('nav.login')}
                </Link>
                <Link href="/register" className="text-indigo-600 hover:text-indigo-500 text-sm">
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
} 